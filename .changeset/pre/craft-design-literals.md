---
'@atom63/eslint-plugin': patch
---

The craft scanner (`scanCss`, `scanSource`) has two new rules, `raw-length` and `raw-mix-weight`, that flag a literal spacing length and a literal `color-mix()` weight. They are off unless the caller passes `literals: true`, so `atom63-craft-css`, `atom63 check` and the ESLint rules report nothing new.
