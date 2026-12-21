# ADR 0011: The host builds production only; previews run on our own machine

**Status:** Accepted, 2026-12-21. YZ proposed moving previews off Vercel ("vercel实际上是我们的prod build上线，但是
很多build 都是为了preview，我们可以走tailscale让自己的设备能预览……真要prod了再推vercel呢"), took the recommended
plan ("按你推荐") and applied it to every project ("全部应用"); see [DECISIONS.md](../DECISIONS.md). It governs how
the docs site and Storybook of this repository reach Vercel, and how a branch is previewed.

## Context

- Vercel bills build time as CPU minutes. Its weekly usage mail of 2026-12-20 showed 12.4K for the cycle so far,
  about five times the same point of the cycle before.
- The billing API, by day and project, from 2026-11-30 to 2026-12-19 (12,136 CPU minutes):
  - this repository's docs site 3,624 and Storybook 2,184, together 48%;
  - atom63-vite's website 1,532, Storybook 1,200 and OS63 1,080;
  - atom63-tools 1,416, atom63-learn 716 and neatnik-site 296.
- This repository's previews were already skipped by the `ignoreCommand`. Its cost came from `main`: 425 merges in
  those 20 days, against about 51 in the same window of the cycle before, and each merge built both sites. 38 of the
  425 were Version Packages merges.
- atom63-tools built a preview of every pushed agent branch. neatnik-site failed every build in about a second, and
  each failure still billed one minute on four cores.
- The price per CPU minute rose from $0.00115 to $0.0035 on 2026-12-08 for every project; the API does not say why.
- YZ already serves two local tools to the tailnet from the Mac mini (the creative review board and the DS
  dashboard): a server on 127.0.0.1 behind `tailscale serve`, kept alive by a LaunchAgent.

## Decision

1. **Vercel builds production only.** Preview deployments are off in the settings of every project in the team
   (2026-12-21), and a new project turns them off when it is created.
2. **This repository deploys on releases.** The docs site and Storybook build on `main` only for a
   "chore: version packages" merge or a commit whose message carries `[deploy]`
   ([AGENTS.md](../../../AGENTS.md), "Deploys"). Every other merge is skipped.
3. **Previews run on the Mac mini.** A self-hosted runner builds each pushed branch, puts the build in a slot that a
   local server serves on its own port, and `tailscale serve` exposes the ports to the tailnet only. The pull request
   gets one comment with the links. The kit and its setup guide are in lead-harness `preview/` (4.28), written to be
   shared.
4. **Agents review through screenshots.** Cloud sessions cannot reach the tailnet. They read the screenshots CI
   already makes (here the `visual` and `docs-visual` jobs; atom63-vite's `pr-screenshots`).
5. **A public repository runs no fork code on the machine.** The preview workflow runs on `push` and `delete`, never
   `pull_request`. A repository that is or will be public and has no runner of its own (evertake) reviews through
   screenshot CI only.

## Options considered

- **A path filter on `main`.** Build only when the docs app, the packages or the root build files change. Measured on
  the 425 merges, it would have skipped 21 (5%): nearly every merge touches `packages/`. Not chosen.
- **Keep Vercel previews behind an opt-in.** This repository and atom63-vite already did (`[preview]`); atom63-tools
  and neatnik-site did not, and opt-ins drift per project. Turning previews off at the project level holds everywhere.
- **Deploy on a schedule** (a deploy hook every few hours). Fewer builds than per merge, but the site would update at
  times unrelated to what it documents. Releases are the moments the published packages change.
- **Public previews with `tailscale funnel`.** No setup on the viewer's device, but previews of unreleased work would
  be on the internet. Not chosen.

## Consequences

- Good: at this cycle's pace, the change saves about 10K CPU minutes, around $35, every 30 days. What remains,
  mostly atom63-vite's production builds, fits roughly within the plan's monthly credit.
- Good: a preview costs nothing and needs no Vercel login; it opens on any of YZ's devices.
- Bad: between releases, the docs site lags `main`. A page that must go out sooner needs `[deploy]` in the merge
  commit's message.
- Bad: previews depend on the Mac mini being on and online, and on its runner and server.
- Bad: cloud agents cannot open a preview; a change that screenshots don't cover needs YZ to look.

## Evidence

- Vercel billing API, daily charges per project, 2026-11-30 to 2026-12-19; deployment lists per project.
- [#937](https://github.com/atom63/atom63-design-system/pull/937): the `ignoreCommand` change.
- lead-harness #19 (version 4.28): the `preview/` kit and its README.
- [docs/runs/2026-12-21-vercel-build-minutes.md](../../runs/2026-12-21-vercel-build-minutes.md): the thread's record.
