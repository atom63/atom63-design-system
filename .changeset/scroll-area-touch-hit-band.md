---
'@atom63/ui-react': patch
---

ScrollArea's thumb keeps its 8px width on a touch screen. Touch used to widen the thumb it draws to 12px; it now widens only where the thumb answers a drag, with a clear 2px band past each long edge, following the 2026-12-14 decision that the input adds hit area and never visual size.
