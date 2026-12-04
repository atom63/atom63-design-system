---
'@atom63/create': minor
'@atom63/cli': patch
---

Adds the `media-wall-page` page template and the `filter-chips` block. The wall shows every picture in a collection, newest first and grouped by day, under a large `PageTitle`, with search, single-choice filter chips, a picture grid that opens `MediaLightbox` and returns to the tile, and `LoadMoreTrigger` at the foot. It covers loading, empty, no-results and load-error states and lays its grid out by container width (3, 4, then 6 columns). The filter chips are a `ToggleGroup variant="pills"` in a `ScrollableList`, one always on, scrolling sideways on a phone.
