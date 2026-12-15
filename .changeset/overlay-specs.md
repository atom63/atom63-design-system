---
'@atom63/ui-react': patch
---

NavigationMenu reads the public motion tokens `--a63-motion-duration-normal` and `--a63-motion-duration-fast` instead of the primitive `--duration-*` values they alias (same values). Ten overlay components (Popover, Tooltip, HoverCard, PreviewCard, Menu, ContextMenu, Menubar, NavigationMenu, Sheet, Drawer) now have a design spec, with new tests for HoverCard, PreviewCard, Sheet and Drawer opening, focus and dismissal.
