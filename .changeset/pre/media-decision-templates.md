---
'@atom63/create': minor
'@atom63/cli': patch
---

Adds the `media-decision` block and the `media-review-page` page template: one decision at a time from a queue of generated pictures, with two to four labelled candidates to pick from (single-select Media Tiles), a main action that names the choice, reject all and request changes with a note, and keys for each (1–4, Enter, X, R, ← →). The page holds the queue, shows an inspector beside the decision on wide screens and a done state at the end. Candidates can be loading or failed. `atom63 build` and `atom63 template` find both.
