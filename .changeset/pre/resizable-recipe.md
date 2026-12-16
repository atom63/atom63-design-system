---
'@atom63/ui-react': patch
'@atom63/design': patch
---

Resizable draws its handle from a recipe. A dragged handle now shows the primary hairline (it read the
library's old `data-resize-handle-active` attribute, which react-resizable-panels 4 no longer sets), and a
disabled handle keeps its subtle hairline and shows a not-allowed cursor on hover instead of lighting up.
