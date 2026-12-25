# Thread 2026-12-25: the horizontal ATOM63 logo at the approved proportions

A project thread. `AppLogo` still drew the combined logos at the proportions from before 2026-11-22, when YZ chose new ones
(「按推荐」, atom63-creative `productions/2026-11-14-atom63-brand/brief.md`). On 2026-12-25 YZ answered 「可以改」 to changing
`AppLogo` here and in atom63-vite, then saw the pictures and kept the old vertical logo:
「感觉竖排还是之前的make sense？不然wordmark会不legible」.

## Outcome

- Horizontal: the wordmark is 0.4 of the symbol's height (was 0.5) and the gap is 0.2 (was 0.25), as in the approved SVG.
- Vertical: unchanged, 0.36 and 0.24. This replaces the vertical logo chosen on 2026-11-22, whose wordmark is as wide as the
  symbol.
- `LOCKUP` in `packages/brand/src/logo/primitives.ts` holds the proportions. `AppLogo` and the docs share card read it.
- atom63-vite's copy of `AppLogo` takes the same values in a pull request of its own.
- YZ then asked for the leftovers too, with one source: 「都改了，保证SoT」. `primitives.ts` here is that source. atom63-vite
  (`pnpm sync:brand-logo`, nightly check) and atom63-creative (`creative brand-logo`, weekly check) copy from it.
- atom63-creative's guidelines and vertical SVGs show the kept vertical logo, and atom63.io's 23 project share cards are
  rendered again as v2 with the 0.2 gap (was 0.4).

## Gotchas worth keeping

- The drawings touch their view box, and a browser clips an SVG to whole pixels, so a wordmark 12.8px high (the horizontal
  logo at the default `height` of 32) lost its bottom edge. Each SVG now has `overflow: visible`.
- The docs header, atom63.io and OS63 use only the `symbol` variant, so none of their pages change.

## Open

- atom63-learn has its own copy with the old horizontal values; it is paused.
