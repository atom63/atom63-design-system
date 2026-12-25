---
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/ui-react': patch
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

A photo, clip or cover that is set aside but still usable has a public dim: `--a63-media-muted-opacity`, and the
`media-muted` utility, which also takes its colour out. A muted `MediaTile` reads the same token and looks the same. It is
for the picture alone, never for text, which would drop below 4.5:1.
