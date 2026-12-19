---
'@atom63/ui-react': patch
'@atom63/design': patch
---

ButtonGroup is now drawn from a recipe: the bar's radius and its height in each size, the members'
flat chrome and ToggleGroup's segment cells (resting, hover, press and toggled on) through the
members' Button slots, the focus rings, the text cell and the separator. The weld (the members'
square inner corners, the endcaps' radii and the collapsed inner borders) stays in the native
sheet. No computed style changes.
