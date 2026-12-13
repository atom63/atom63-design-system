---
'@atom63/styles': patch
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Make the theme-following control details public so products stop reading internal tokens for control-like surfaces of their own: `--a63-control-radius` (overridable, in Corner radius), and read-only `--a63-field-shadow`, `--a63-surface-inner-shadow`, `--a63-surface-backdrop` (Elevation) and `--a63-control-feedback-duration` / `--a63-control-feedback-ease` (Motion). Closes #785.
