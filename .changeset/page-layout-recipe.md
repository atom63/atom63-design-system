---
'@atom63/ui-react': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
---

Page, Container, Section and ReaderLayout draw their padding, gaps and max-width frames from the new `page-layout` recipe. `containerMaxWidthStyles` now maps to `a63-MaxWidth-*` class hooks. Fixes: `maxWidth="widest"` caps at 88rem (it generated no rule before, so it never capped), and a flush Section (the default) no longer gains top padding between the sm and md viewports.
