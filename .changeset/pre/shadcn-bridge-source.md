---
'@atom63/design': patch
'@atom63/styles': patch
---

`@atom63/styles/compat/a63-from-shadcn` is now generated from `@atom63/design`'s `compat/a63-from-shadcn.json`. The bridge's own values (its mapping onto the host's shadcn variables and its flat archetype) are written there; the 145 values it shares with the foundation (the mix scale, motion, the category palette, type sizes, media colors) are marked `{ "from": "foundation" }` and read from the token manifest, so they can no longer drift from the foundation as the motion tokens did in #740. Every token resolves as before: 3,720 computed values compared in Chromium (light and dark, at rest, under reduced motion and on a coarse pointer, wide and narrow) are identical. A few foundation colors print in a different but equal notation (`rgba(0, 0, 0, 1)` for `rgb(0 0 0)`).
