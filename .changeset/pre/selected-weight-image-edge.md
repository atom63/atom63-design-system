---
'@atom63/ui-react': patch
---

Polish from the harness design-craft skills:

- Selected and current items keep their text weight, so moving the selection never reflows a row. `NavigationMenuLink` with `active` takes the selected plate (`--a63-selected-background` and `-foreground`) instead of weight 600; `SelectItem`, `SidebarMenuButton` and `SidebarNavTree` drop their weight 500 and keep their check or plate.
- `Image` draws a 1px edge just inside the picture (primary text at 10%), so a picture close to the page colour still reads as bounded. Opt out with `[data-slot='image']::after { content: none; }`.
- Dialog, AlertDialog, Sheet, Drawer and Card titles balance their lines when they wrap; Calendar day numbers use tabular figures; the Sidebar rail transitions only `translate` and `background-color`.
