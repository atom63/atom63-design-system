---
'@atom63/create': minor
'@atom63/cli': patch
---

Adds the `collections-page` page template: the phone-first index of a media library, with a large `PageTitle`, a card per collection with a four-picture mosaic cover, and each collection as an `ItemGroup variant="inset"` list of its projects (thumbnail, status line, chevron). It covers loading, empty and load-error states and lays its cards out by container width (2, 3, then 4 columns). The `reading-page` contents rail now scrolls to the heading and focuses it instead of following the `#id` fragment, so an app that routes on the hash keeps its route.
