---
'@atom63/demo-recorder': minor
---

Add comparison scenes: before/after videos with two panels side by side. A scene with `before` and `after`
setups records its one `run` script on each version of the UI and composites them on a stage with a headline
(plain or a mono command line), a label under each panel (a Before/After pill, or a ✕/✓ verdict) and an
optional code card. `mode: 'together'` plays both at once; `'sequential'` plays before, then after. Join
several with `--reel` as chapters. See SOP section 5.
