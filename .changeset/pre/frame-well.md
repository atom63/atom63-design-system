---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Frame is now a well: the tray draws the one edge and its panels separate from it by fill. `Frame` `border` defaults to `off` (was `strong`), a `FramePanel` no longer inherits the tray's ring (it takes one only from its own `border`), and panels drop the outer surface shadow. This removes the nested outlines and stacked panel edges the runtime `one-boundary` and `nested-outline` checks found. Pass `border="subtle"` or `"strong"` to ring a tray or a panel explicitly.
