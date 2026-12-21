# Thread 2026-12-21: Vercel build minutes

A project thread, not a lead run. Vercel's weekly usage mail (2026-12-20) showed 12.4K build CPU minutes this cycle,
about five times the last; YZ asked why and how to cut it, then chose "Vercel only builds production, previews move
to the Mac mini over Tailscale" ("按你推荐", 2026-12-21), and asked that the preview flow go into the harness or a
shareable SOP.

## Outcome

| What | Where |
| --- | --- |
| Previews off in the Vercel settings of the 13 projects that built this cycle (`previewDeploymentsDisabled`) | Vercel API, 2026-12-21 |
| Docs site and Storybook deploy on `main` only for a Version Packages merge or a `[deploy]` commit | #937 |
| Branch previews on the Mac mini: runner builds, `serve.mjs` per-port slots, `tailscale serve`, PR comment; SOP | lead-harness #19 (4.28) |

Numbers, from the Vercel billing API by day and project (Nov 30 to Dec 19, 12,136 CPU minutes): atom63-docs 3,624,
atom63-ds-storybook 2,184, website 1,532, atom63-tools 1,416, atom63-vite Storybook 1,200, OS63 1,080, learn 716,
neatnik-site 296. This repo's previews were already skipped; its cost was 425 merges to `main` (about 51 in the same
window last cycle), each building both sites. 38 of the 425 were Version Packages merges.

## Gotchas worth keeping

- Every build bills at least one minute on all four cores (4 CPU minutes), even one that fails in a second.
  neatnik-site failed about 60 times in two days because its Root Directory exists only on an unmerged branch.
- A build the `ignoreCommand` skips shows as CANCELED and costs nothing measurable.
- A path filter on `main` would have skipped only 21 of the 425 merges: nearly every merge touches `packages/`.
- The price per CPU minute went from $0.00115 to $0.0035 on Dec 8 for every project; the API doesn't say why.
- `[deploy]` has to be in the merge commit's message; a squash of a one-commit PR takes the commit's title.

## Open

- Mac mini setup for previews (lead-harness `preview/README.md`), then a `preview.yml` here and in atom63-vite.
  This repo is public: the workflow runs on push, never `pull_request`, and needs a runner registered for it.
- Check the Vercel Billing page for why the per-minute price tripled on Dec 8.
