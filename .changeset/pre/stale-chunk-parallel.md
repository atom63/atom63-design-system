---
'@atom63/ui-react': patch
---

`installStaleChunkReload` holds back every chunk that fails while its reload is on the way. A page that asked for several chunks at once after a deploy showed the error page until the reload landed, because only the first failure was held back.
