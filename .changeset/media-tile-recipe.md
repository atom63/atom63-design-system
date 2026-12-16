---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
'@atom63/design': patch
---

MediaTile draws its fill, radius, type, padding, pressed edge, focus ring, disabled and muted fades,
check and corner from a recipe. Its contract now lists the `hover` and `focus-visible` states it
always drew, and its spec gains a `picture` part (what a muted tile fades). The label's weight reads
`--font-weight-medium` instead of a literal 500. No computed style changes.
