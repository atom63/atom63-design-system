# Card footer band gap (2026-12-23)

Found while recording demo clips of the revamp with `evertake` (real components, no Storybook).

## Outcome

- The space above the default `CardFooter` band is the card's inset plus the content's padding, the same as at the
  sides: 16px at the defaults, as in shadcn's Card. It was 10px, short by the 6px inset, since #975 added the band.
- `card.browser.test.tsx` measures it in Chromium for every card and content padding, inside a form, and in a
  stretched card. 16 of its 22 cases fail on the old CSS.

## Gotchas

- The inset goes back as a margin on what sits above the band. On the band it would replace the auto margin that holds
  the band to the foot of a stretched card.
- `*.browser.test.tsx` files import stylesheets, so the `ui-react` typecheck now leaves them all out.
- `evertake` keeps one frame cache per scene: recording a scene's wide and square cuts at once from one folder
  corrupts both. Use two copies of the folder.

## Still open

- The bare footer keeps its 10px above, unchanged here.
