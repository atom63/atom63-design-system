# Thread 2026-12-24: docs site load error after a deploy

A project thread. YZ pasted the docs site's error page: "Failed to fetch dynamically imported module:
https://system.atom63.io/assets/home-6d5Lq7x_.js".

## Outcome

- Cause: a tab opened before the #988 deploy. The chunk is in the #971 deployment and a 404 in the live one, whose own
  HTML and chunks load. Production was never broken for a fresh page load.
- The docs site never installed `installStaleChunkReload` from `@atom63/inform`, the pattern its own Inform page
  describes. It does now, and its lazy pages wait for the reload instead of painting the error page.
- `@atom63/inform`: the listener holds back every chunk that fails while its reload is on the way, not only the first.
- `check:docs-stale-chunk` acts out a deploy in a browser, in the docs CI job.

## Gotchas worth keeping

- Holding back `vite:preloadError` with `preventDefault()` makes the import resolve to `undefined`. A `lazy()` page that
  reads `module.default` from it throws, so the error page still shows until the reload lands. `loadChunk`
  (`apps/docs/src/lib/load-chunk.ts`) keeps such an import pending.
- `system.atom63.io` may be blocked in a cloud session. The Vercel connector's `web_fetch_vercel_url` reads it, and each older
  deployment by its own URL, which is how a missing chunk can be traced to the deploy it came from.

## Open

- A tab opened before this fix is deployed doesn't have the listener, so it can still show the error once.
- Vercel sends the one-year `immutable` header on a 404 under `/assets/` too. Not changed.
