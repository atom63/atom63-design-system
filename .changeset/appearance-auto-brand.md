---
'@atom63/ui-react': patch
---

`AppearancePanel` and `AppearanceMenu` take `autoBrand`. It is on by default and offers the `Auto` primary, which takes its color from the host's wallpaper. Set `autoBrand={false}` on a page with no wallpaper, where Auto could only fall back to the default blue. The docs site turns it off and maps a saved Auto back to the default brand.
