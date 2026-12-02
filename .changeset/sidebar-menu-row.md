---
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
'@atom63/create': patch
'@atom63/cli': patch
---

Add `SidebarMenuRow`: a static row in a sidebar menu, laid out like `SidebarMenuButton` (with its `size`) but not interactive, for a signed-in user or a status line with no action. In the icon rail it collapses as the button does: only its icon or avatar shows and its text stays readable to assistive technology. The app-shell template's user row without a menu uses it instead of `in-data-[collapsible=icon]:` overrides, and now has the same height as the menu version.
