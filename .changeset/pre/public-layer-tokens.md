---
'@atom63/styles': minor
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Add public stacking layers: `--a63-layer-raised`, `-sticky`, `-overlay` (the scrim behind a modal), `-modal`, `-popover`, `-tooltip`, `-toast` and `-max`, in a read-only `layers` group of the public tier and a new `@atom63/styles/tokens/layer` entry. Set `z-index` from them (`z-(--a63-layer-modal)`) instead of the internal `--z-layer-*` primitives.
