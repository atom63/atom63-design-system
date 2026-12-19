---
'@atom63/ui-react': patch
---

ScrollableList: dragging no longer throws when the pointer cannot be captured (a pointer that has already lifted, or one a script dispatched); the drag still follows it, and the capture is released only when it was taken.
