---
'@atom63/styles': patch
'@atom63/ui-react': patch
---

Menu and listbox rows (DropdownMenu, ContextMenu, Menubar, Select, Autocomplete) on a touchscreen in the web design language floor at 36px instead of 44px. A new `--a63-menu-row-min-size` token carries the floor: `min(--a63-row-min-size, 2.25rem)` in the web design language, the full `--a63-row-min-size` (44px on touch) in the iOS one, and the control minimum on a fine pointer, so desktop is unchanged. The web menu keeps its web type size, and that text in a 44px row read as an iOS sheet dropped into a web page. Each row's hit area now reaches into the 2px gap to its neighbours, so a tap between two rows lands on one and the tap pitch is 38px.
