---
'@atom63/ui-react': patch
'@atom63/styles': patch
---

The tarballs no longer carry files only the source tree uses. `@atom63/ui-react` stops packing the 83 `*.native.css` files (342 kB) whose rules are already generated into each component's stylesheet, and `@atom63/styles` stops packing its 107 browser tests and their helpers (395 kB). Nothing a consumer imports changes.
