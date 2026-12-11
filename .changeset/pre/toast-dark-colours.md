---
'@atom63/ui-react': patch
---

Toaster: a default toast paints its description, cancel button and close button from tokens (`--a63-text-secondary`, `--a63-surface-muted`, the toast's own fill and text), so they stay legible in dark mode when the host has no `theme` prop.
