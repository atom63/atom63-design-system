---
'@atom63/styles': minor
'@atom63/design': minor
'@atom63/ui-react': minor
'@atom63/create': patch
---

Text in Terminal and in the pixel font reads in the right order and at a readable strength.

- **Terminal:** primary text now has more contrast than secondary text, in light and dark mode and on every brand. It had less.
- **Font axis:** controls and labels follow `data-a63-font`, where they stayed in the sans font. Terminal keeps its mono controls through the new `--a63-control-font-face`.
- **Pixel font:** `data-a63-font="pixel"` raises normal weight to 800 and the heavier weights to 900, and the text roles follow. `UIProvider` applies the app font and its normal weight. An app that sets `font-family: var(--a63-font-app)` on its own root should add `font-weight: var(--font-weight-normal)` beside it.
