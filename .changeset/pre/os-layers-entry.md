---
'@atom63/styles': minor
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

**Breaking:** the OS63 window layers move out of the foundation into the OS entry. `--z-layer-window`, `-window-overlay`, `-window-ceiling`, `-snap-preview`, `-launcher`, `-dock`, `-overview-backdrop`, `-overview-window`, `-overview-label`, `-switcher`, `-lock` and `-boot` are now declared by `@atom63/styles/os` (or `@atom63/styles/os/layers` alone), and their JS numbers come from `OS_Z_LAYERS` in the new `@atom63/styles/os/z-layers` entry instead of `Z_LAYERS`. The values do not change, and the foundation keeps the layers any product needs; product UI should keep using the public `--a63-layer-*` tokens.

Migration: an OS63 shell that reads these layers imports `@atom63/styles/os/layers` (or `@atom63/styles/os`) in its global CSS, and reads `OS_Z_LAYERS.window`, `.windowCeiling`, `.snapPreview` and `.overview*` from `@atom63/styles/os/z-layers`.
