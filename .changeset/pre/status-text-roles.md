---
'@atom63/styles': minor
'@atom63/cli': patch
---

Add text-safe status roles: `--a63-text-info`, `--a63-text-success` and `--a63-text-warning` (with the existing `--a63-text-danger`), exposed to Tailwind as `text-info-text`, `text-success-text`, `text-warning-text` and `text-destructive-text` and to the shadcn compat sheet as `--info-text` and so on. They keep WCAG AA 4.5:1 on the page, the panel and the muted fill in every theme and mode. The status accents (`--a63-status-*`, `text-warning`) stay for dots, bars, borders and icons: the warning accent is about 3.5:1 on the light page, too low for body text. Fixes #400.
