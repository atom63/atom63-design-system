---
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
'@atom63/create': patch
---

The page tier has public tokens. `--a63-spacing-region-tight` to `-spacious` (32 to 160px, `py-region-loose` in
Tailwind) are the space above and below a region of a page: they grow at the sm and md viewports and follow density.
`--a63-page-width-narrowest` to `-widest` (576 to 1408px, `max-w-page-wide`) are the widths of `Container` and
`GridChrome`. `Section`, `Container` and `GridChrome` read them, with no change to what they draw.
