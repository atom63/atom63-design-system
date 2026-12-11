---
'@atom63/ui-react': patch
---

ToggleGroup's stylesheet is now generated from its design recipe (`packages/design/components/toggle-group/recipe.json`) and `toggle-group.native.css`, with no change to its computed styles. The welded corners and seams of a segmented bar now apply only to the `segmented` variant, which the pills and ghost variants used to undo.
