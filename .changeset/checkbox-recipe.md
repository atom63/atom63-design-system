---
'@atom63/design': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
---

Checkbox draws from a recipe in `packages/design`, like Radio: `checkbox.css` is generated, with its layout, target, hidden indicator, hover lean and reduced-motion state in `checkbox.native.css`. Its contract lists the `focus-visible` state it shows. Computed styles are unchanged.
