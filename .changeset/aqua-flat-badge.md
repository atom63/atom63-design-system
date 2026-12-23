---
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
---

Aqua draws a Badge flat, with a pale fill and dark text and no sheen or shadow, so it no longer reads as a button. The Badge recipe reads optional `--a63-badge-*` fill, label and shadow tokens; the other themes don't set them and look the same.
