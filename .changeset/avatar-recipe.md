---
'@atom63/ui-react': patch
---

Avatar's stylesheet is now generated from its design recipe (`packages/design/components/avatar/recipe.json`) and `avatar.native.css`. Its computed styles are unchanged, except that a hue fallback's background is one layer on the page surface colour where it used to be two (the second an empty layer), which paints the same.
