---
'@atom63/ui-react': minor
---

- `ContextMenuContent` takes `anchor="trigger"` to open against the trigger element instead of at the pointer, with `align`, for a dock item or toolbar button whose menu should sit beside it. The default stays `pointer`.
- `MediaTile` takes `onActivate`: the picture and caption become a plain action button with no pressed state, for a tile that opens, applies or inserts something (a swatch, a template, a sticker).
