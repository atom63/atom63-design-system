# Branch previews on your own machine

Hosted platforms build a preview of every pushed branch. With coding agents pushing all day, those builds can cost
more than production. This folder moves previews to a machine you already own (a Mac mini, a home server) and keeps
the hosting platform for production only:

- each pushed branch is built by a self-hosted GitHub Actions runner on that machine;
- `serve.mjs` serves each build on its own loopback port, and `tailscale serve` exposes those ports to your tailnet
  only, over HTTPS, with no login page and no cost;
- the pull request gets one comment with the links, updated on every push; deleting the branch frees its slot.

Agents in the cloud can't reach your tailnet. They review through screenshots your CI already posts (a Playwright or
visual-regression job that comments or uploads images); the links are for you and your devices.

## What's here

| File | What |
| --- | --- |
| `publish.mjs` | puts a build in a slot (`publish <key> <dir>`), frees a branch (`unpublish`), drops stale slots (`gc`), writes the PR comment (`markdown`) |
| `serve.mjs` | serves the slots on loopback ports, the first port an index of all of them (`/hub.json` gives it as JSON); unknown paths fall back to `index.html` for client-side routes |
| `tailscale-serve.sh` | exposes the ports to the tailnet with `tailscale serve` (`off` removes them) |
| `com.example.branch-preview.plist` | a LaunchAgent that keeps `serve.mjs` running on macOS |
| `workflow.yml` | the GitHub Actions template |

Node 20 or later, no dependencies. Tests: `node --test tests/preview.test.mjs`.

## How it fits together

```
git push ──▶ runner on the machine ──▶ build ──▶ publish.mjs ──▶ ~/previews/slots/9103 ─▶ build folder
                                                     │
PR comment ◀── gh api ◀── markdown                   ▼
https://<machine>.<tailnet>.ts.net:9103/ ◀── tailscale serve ◀── serve.mjs on 127.0.0.1:9103
```

Each build gets its own port so the app runs at `/`, as in production: absolute asset paths and client routers work
without a base path. Slots are reused: a key (`owner/repo#branch#app`) keeps its port across pushes, and when all are
taken the slot updated longest ago is reused. 20 slots is plenty for one person's open branches.

## Set up the machine (once)

1. **Tailscale:** install it and sign in. In the admin console, turn on MagicDNS and HTTPS certificates. Note the
   machine's name (`<machine>.<tailnet>.ts.net`).
2. **Runner:** register a self-hosted runner for each repository (or the organization) on this machine, running as
   your user, with a label such as `preview`. Add `PREVIEW_BASE_URL=https://<machine>.<tailnet>.ts.net` (and
   `PREVIEW_ROOT`, `PREVIEW_PORTS` if you change them) to the runner's `.env` file, then restart it.
3. **Server:** copy `com.example.branch-preview.plist` to `~/Library/LaunchAgents/`, fill in the paths (this folder
   from a checkout that stays put, Node, the previews folder, the log) and load it with `launchctl bootstrap`. Check:
   `curl http://127.0.0.1:9100/` shows "Previews". On Linux, a systemd user unit running the same command works.
4. **Tailnet:** `sh tailscale-serve.sh`, then open `https://<machine>.<tailnet>.ts.net:9100/` on your phone.

**Media:** if the hosting platform rewrites some paths to a bucket (on Vercel, `rewrites` in `vercel.json`), the
static build doesn't hold those files. Set `PREVIEW_REDIRECTS` in the LaunchAgent to the same prefixes, space-separated
`<prefix>=<url>` pairs such as `/images/=https://media.example.com/images/`: a missing file under a prefix gets a 302 to
the URL plus the rest of its path. Files the build does hold are still served from it. After changing the
plist, load it again (`launchctl bootout gui/$(id -u)/<label>`, then `launchctl bootstrap`); `kickstart` keeps the old values.

**Your own index:** set `PREVIEW_HOME` to a URL and the index page redirects there, for a page of yours that reads
`/hub.json`. `/index` still shows the built-in list.

Keep the machine awake (macOS: Energy, "Prevent automatic sleeping"): previews and builds stop while it sleeps.

## Wire a repository

1. Copy `workflow.yml` to `.github/workflows/preview.yml`. Fill in the build step and one `publish` line per app
   (its name and its static output folder). Pin the actions the way the repository pins its others.
2. Turn off the hosting platform's previews. On Vercel: Project Settings > Git, or the API's
   `previewDeploymentsDisabled: true`. Production deploys from `main` stay as they are.
3. Push a branch and open a pull request: the comment appears when the build finishes.

## Which projects get a preview

- **Every project on the hosting platform deploys production only.** Turn previews off when you create a project,
  not after the first bill.
- **A project someone looks at before merging** (a site, a docs site, a Storybook) gets `preview.yml`.
- **A project nobody previews** (an API, a library with its own tests, a dormant site) gets nothing more.
- **A public repository without a runner of its own** (or one about to go public) gets no runner on your machine.
  Review it through screenshot CI on hosted runners.

## Safety

- The workflow runs on `push` and `delete`, never `pull_request`: a fork's code must not run on your machine. Only
  people who can push to the repository trigger it. Don't change this on a public repository.
- `serve.mjs` listens on 127.0.0.1 only; `tailscale serve` is the one way in, and it reaches your tailnet only. Never
  use `tailscale funnel` for previews: it publishes them to the internet.
- Builds hold whatever the branch builds. Don't put secrets in a static build.

## Costs and limits

- Previews depend on the machine being on and online.
- Each push builds on your machine; `concurrency` cancels a build when a newer push to the branch arrives.
- Builds older than 14 days are dropped by `gc`, which the workflow runs after each publish.
