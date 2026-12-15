---
'@atom63/styles': patch
---

The DTCG token sources are now written in `packages/design/tokens`; the files under `src/` are copies the build reads. Generated stylesheets and the token manifest name the design source in their provenance (`source`), so manifest `source` paths now start with `packages/design/tokens/`. No token value changes.
