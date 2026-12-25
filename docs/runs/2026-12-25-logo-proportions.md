# Thread 2026-12-25: the ATOM63 logo at the approved proportions

A project thread. `AppLogo` still drew the combined logos at the proportions from before 2026-11-22. YZ chose new ones that
day (「按推荐」, atom63-creative `productions/2026-11-14-atom63-brand/brief.md`) and answered 「可以改」 on 2026-12-25 to
changing `AppLogo` in this repo and atom63-vite.

## Outcome

- `LOCKUP` in `packages/brand/src/logo/primitives.ts` holds the proportions, as fractions of the symbol's height: horizontal
  wordmark 0.4 high, vertical wordmark as wide as the symbol, both gaps 0.2. `AppLogo` and the docs share card read it.
- `AppLogo` measures the same as the approved SVGs in `selected/logo/`. The symbol and wordmark drawings did not change.
- atom63-vite's copy of `AppLogo` takes the same values in a pull request of its own.

## Gotchas worth keeping

- The drawings touch their view box, and a browser clips an SVG to whole pixels, so a wordmark 12.8px high (the default
  `height` of 32) lost its bottom edge. Each SVG now has `overflow: visible`.
- The vertical logo is for a symbol height of 44 and up, from the same brand page.
- The docs header, atom63.io and OS63 use only the `symbol` variant, so none of their pages change.

## Open

- atom63.io and OS63 `og.png` are flat pictures with the old vertical logo, and atom63.io's project share cards
  (`generate-og-cards.mjs`) have a 0.4 gap. Both need new pictures, not a code change.
- atom63-learn has its own copy with the old values; it is paused.
