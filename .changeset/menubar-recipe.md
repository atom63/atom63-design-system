---
'@atom63/design': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
---

Menubar draws its bar and titles from a recipe in `packages/design` and composes DropdownMenu for its menus. Its contract lists the `hover` and `focus-visible` states its titles show. `menubar.css` is generated; computed styles are unchanged.
