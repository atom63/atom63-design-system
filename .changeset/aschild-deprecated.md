---
'@atom63/ui-react': patch
---

`asChild` on Drawer's Trigger and Close and on the Sidebar parts (`SidebarGroupLabel`, `SidebarGroupAction`, `SidebarMenuButton`, `SidebarMenuAction`, `SidebarMenuSubButton`) is now marked `@deprecated`: pass the element as `render` instead, as every other component takes it. It still works. SidebarNavTree uses `render` internally.
