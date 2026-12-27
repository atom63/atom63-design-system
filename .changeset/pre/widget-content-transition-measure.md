---
'@atom63/ui-react': patch
---

`WidgetHostContentTransition` no longer forces a layout of the page when it mounts or swaps content. It keeps the outgoing layer's width with a `ResizeObserver` instead of reading `offsetWidth` in a layout effect, which made every widget that mounted mid-scroll pay for a full-page layout inside its commit. The exit animation is unchanged; without `ResizeObserver` it measures as before.
