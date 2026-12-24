---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-foundation': patch
'@atom63/ui-react': minor
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Aqua draws Tabs, SegmentedControl, ToggleGroup, Toggle and Switch in the same early Mac OS X gel as its Buttons: a grey-white bar whose selected cell fills it edge to edge, blue for the front tab and the accent tone. Its panes (Card, Frame, Alert and the other surfaces) are flat, pinstriped and nearly square. The `attached` Tabs panel keeps square top corners in a theme that sets `--a63-surface-radius`. Other themes look as before. A theme can style these controls alone through optional hooks: `--a63-tabs-*` (the attached tab's `--a63-tabs-attached-seam-*` included), `--a63-segment-pill-*`, `--a63-segment-inset`, `--a63-segment-primary-gloss`, `--a63-segment-primary-plate-shadow`, `--a63-segment-subtle-foreground`, `--a63-toggle-on-gloss`, `--a63-toggle-primary-gloss` and `--a63-switch-{on,off,thumb}-*`. A light or dark scope nested in a theme now also updates the theme's aliases of values that only the theme changes by mode.
