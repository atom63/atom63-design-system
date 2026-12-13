---
'@atom63/styles': patch
'@atom63/eslint-plugin': patch
'@atom63/cli': patch
---

Add the public, read-only `--a63-on-media-shadow` and `--a63-on-media-shadow-strong`, with the `text-shadow-on-media(-strong)` and `drop-shadow-on-media(-strong)` utilities, for a bare mark or label drawn straight on a photo or wallpaper. Each is one shadow with no spread, so it works as `text-shadow` and inside `filter: drop-shadow()`. Closes #784.
