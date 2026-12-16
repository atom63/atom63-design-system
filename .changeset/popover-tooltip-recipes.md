---
'@atom63/design': patch
'@atom63/ui-react': patch
---

Popover and Tooltip draw from recipes in `packages/design`: `popover.css` and `tooltip.css` are now generated, with their layout, handle behaviour and motion in `*.native.css`. The expression schema accepts the `start` and `padding-box` keywords. Tooltip's `instant` state is marked as drawn by structure (it only stops the transitions). Computed styles are unchanged in every theme and mode.
