---
'@atom63/ui-react': patch
---

Drawer's `--a63-drawer-viewport-gutter` alias reads `--a63-drawer-gutter` with no fallback of its
own: `@atom63/styles` always declares the gutter (6rem), so the value is unchanged.
