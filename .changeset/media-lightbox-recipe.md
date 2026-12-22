---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Draw MediaLightbox's chrome, dock, thumbnails and failed-photo notice from its recipe.

- The viewer and its backdrop sit on the overlay layer (`--z-layer-overlay`), above the page's modals and drawers, where they sat at a literal z-index of 50; a photo opened from inside a dialog now comes up over it.
- Spacing follows the hierarchy: the dock keeps the same group inset as the control cluster (16px, was 12px), and the controls, the dock's rows, the caption and counter, and the thumbnails sit an item step apart (8px, were 6, 10 and 12px).
- The headless parts keep their defaults through the recipe at attribute weight: the backdrop's media stage, the track's gap (`--a63-media-lightbox-gap`, else the group step) and the thumbnail strip's gap. A caller's class still wins.
- In a right-to-left gallery the side chevrons sit on the logical edges and point that way.
- The contract gains the `selected`, `focus-visible` and `disabled` states and the backdrop, strip, thumbnails, error and retry slots.
