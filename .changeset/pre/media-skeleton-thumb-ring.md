---
'@atom63/ui-react': patch
---

`Image` shows the system `Skeleton` (its own fill and shimmer, with the container's corner) while a picture loads, in place of a `bg-muted` pulse that could not be seen on a muted card. The `MediaLightbox` thumbnail strip pads its scroll box so the active thumbnail's ring and the focus outline are no longer clipped at the strip's edges.
