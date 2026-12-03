---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Menus name their highlight tones `neutral` and `accent`, like every other contract. `DropdownMenuContent`, `DropdownMenuSubContent`, `ContextMenuContent`, `ContextMenuSubContent`, `SelectPopup` and `AutocompletePopup` take a typed `tone` prop (default `neutral`); a submenu opens in its parent's tone unless it sets its own. `primary` is kept as a deprecated alias of `accent` (`menuToneAliases`). The recipe now reads `[data-tone='accent']`: if you set `data-tone="primary"` on a menu popup by hand, pass `tone="accent"` instead.
