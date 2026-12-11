---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

Dialog's stylesheet is now generated from its recipe in `packages/design` (ADR 0010); nothing draws differently. The default footer's muted band now mixes with `transparent` in oklab instead of oklch, which keeps the surface's hue in Chromium. Dialog's contract now lists `hover` and `pressed` among its states: the close button takes the control hover fill under a pointer and while pressed.
