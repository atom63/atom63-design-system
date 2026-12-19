---
'@atom63/design': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
---

NavigationMenu is drawn from a recipe in `@atom63/design`. Its contract lists the hover and focus-visible states its titles and links draw, and its spec names the title's chevron as a part. The narrow-screen viewport rule now stops below the small step (40rem) instead of including it, so a 640px screen gets the same row as every wider one.
