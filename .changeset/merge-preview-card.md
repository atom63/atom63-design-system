---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/cli': patch
---

Merges PreviewCard into HoverCard. Both drew the same Base UI primitive with the same surface, so `PreviewCard`, `PreviewCardTrigger`, `PreviewCardPopup`, `previewCardContract` and `recipes/preview-card.css` are gone.

Migration: use `HoverCard`, `HoverCardTrigger` and `HoverCardContent`; the props are the same. `PreviewCardPopup` set its parts 8px apart in a column, so give `HoverCardContent` `className="grid gap-item"` where you relied on that.
