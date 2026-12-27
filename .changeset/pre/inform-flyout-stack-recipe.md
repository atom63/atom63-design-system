---
'@atom63/ui-react': patch
'@atom63/design': patch
---

InformFlyoutStack takes its geometry from the corner flyout recipe (part `stack`): the edge inset, the 14px peek, the 5% narrowing per card and the item-spacing gap are recipe slots, and the stack's width is a recipe value. The component only measures card heights and passes them as custom properties; the stylesheet draws the offsets. Placement and rendering are unchanged.
