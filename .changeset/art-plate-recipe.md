---
'@atom63/ui-react': patch
'@atom63/design': patch
---

ArtPlate draws its surface, text, card radius, veil colour and strength, and content padding from a
recipe. Its private `--a63-art-plate-veil-*` custom properties become the slots `--art-plate-veil`,
`--art-plate-veil-color` and `--art-plate-veil-strength`, which clears four component values from
the public `--a63-*` namespace. `--a63-art-plate-focus` and `--a63-art-plate-focus-mobile` are
unchanged. No computed style changes.
