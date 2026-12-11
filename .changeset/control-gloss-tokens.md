---
'@atom63/styles': patch
'@atom63/cli': patch
---

The control's gloss, highlight and press transform (`--a63-control-gloss`, `--a63-control-highlight`, `--a63-control-press-transform` and their `--a63-action-control-*` readers) are DTCG tokens now, no longer hand-written CSS: gloss and highlight as DTCG `gradient` tokens (an empty list is `none`), the press transform as Atom63's `transform` type, with iOS's `scale(0.97)` in the environment resolver. The CSS they print is the same; the golden cells now hold their values in every look.
