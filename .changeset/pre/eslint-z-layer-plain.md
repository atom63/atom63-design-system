---
'@atom63/eslint-plugin': patch
---

`internal-primitive` (and `atom63-craft-css`) now answer `--z-layer-base`, `--z-layer-default` and `--z-layer-below` with the plain value to write instead: inside a component, sibling order is a plain `z-10`, `z-0` or `-z-1`, which `raw-z-index` lets pass. The public `--a63-layer-*` order stays for stacking across components (#702).
