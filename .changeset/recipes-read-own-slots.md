---
'@atom63/design': patch
---

MediaLightbox and MdxProse recipes read their own slots as slots, not by the CSS names the web binding prints, so their golden cells now carry a value for every field and a renderer without CSS can draw them. The generated CSS does not change.
