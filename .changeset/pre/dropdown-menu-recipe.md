---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

The shared menu stylesheet (DropdownMenu, ContextMenu, Menubar, Select's and Autocomplete's panels and rows) is now generated from DropdownMenu's recipe in `packages/design` (ADR 0010): the panel's overlay paint, the rows' geometry and type, the neutral and accent highlight, the destructive and disabled rows, the label, separator, shortcut, indicator and submenu arrow. The structure (layout, the popup's motion, inset rows, the keyboard focus ring, right-to-left chevrons, reduced motion and forced colours) stays hand-written in `menu.native.css`. The DropdownMenu contract now lists the `tones` its content takes (from the menu contract). Computed styles are unchanged.
