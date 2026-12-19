---
'@atom63/design': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
---

Sidebar is drawn from a recipe in `@atom63/design`. Its contract lists the hover, pressed, open, focus-visible, disabled and current states its rows draw, and its spec names the parts the recipe draws (the surface, the static column, the content plate beside an inset sidebar, group labels and actions, static rows, badges and nested lists). An outline row now shows its current, open and pressed states (they were hidden under the outline's page fill), and a current accent row keeps its accent wash while hovered.
