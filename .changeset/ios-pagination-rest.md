---
'@atom63/ui-ios': patch
---

`AtomPaginationIntent.idle` has the raw value `rest`, the pagination contract's name for its resting state, and the renderer conformance evidence uses `focus-visible` and `rest` where the field contracts renamed their states.
