---
'@atom63/ui-react': patch
---

`Sidebar` no longer adds a viewport of empty scroll at the end of the page when a layout pins its container with `position: sticky` inside its own scroller (a docs site under a header). The full-height gap and the container now share one grid cell, so the sticky container starts at the top of the column instead of below the gap. The fixed container is unchanged.
