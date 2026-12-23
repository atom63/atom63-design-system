---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-foundation': patch
'@atom63/ui-react': minor
---

Controls no longer vanish on a muted container. Put `data-a63-ground="muted"` on a container painted with `--a63-surface-muted` and the tracks and quiet fills inside it (SegmentedControl, Slider, Progress, the Tabs track, ToggleGroup, ButtonGroup, a secondary Button, a muted Badge, the appearance panel's choice tracks) sit one step below it in light and dark; `data-a63-ground="base"` on a page or panel surface nested in it switches back. These recipes now read the new `--a63-control-well-background`, which is the muted surface by default, so nothing changes without the attribute. The modern and aqua themes no longer set `--a63-segment-background` and `--a63-segment-track-background`: they repeated the recipes' own default.
