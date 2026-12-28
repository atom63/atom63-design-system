---
'@atom63/design': patch
'@atom63/styles': minor
'@atom63/ui-foundation': patch
'@atom63/ui-react': minor
---

In the macOS theme, a filled `Input`, `SearchField` or `Textarea` on a sidebar is clear glass with light along its edge, as on a Mac. It was a grey well, darker than the selected row. A `SearchField` in that theme is a capsule. A theme can now draw a filled field its own way with `--a63-field-filled-background`, `--a63-field-filled-shadow` and `--a63-field-filled-border-width`, and round a search field with `--a63-field-search-radius`.
