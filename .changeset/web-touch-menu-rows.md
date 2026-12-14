---
'@atom63/styles': patch
'@atom63/ui-react': patch
---

Menu and listbox rows (DropdownMenu, ContextMenu, Menubar, Select, Autocomplete) on a touchscreen in the web design language floor at 32px instead of 44px, as shadcn, Base UI, Ark UI and Frosted UI menus do. A new `--a63-menu-row-min-size` token carries the floor: `min(--a63-row-min-size, --a63-menu-row-cap)`, where `--a63-menu-row-cap` is 32px in the web design language and 44px in the iOS one, so iOS menus keep their 44px rows and desktop is unchanged. The web menu keeps its web type size, and that text in a 44px row read as an iOS sheet dropped into a web page. A row followed by another row now owns the 2px gap below it as hit area, so a tap between two rows lands on one.
