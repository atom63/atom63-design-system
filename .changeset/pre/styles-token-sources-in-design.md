---
'@atom63/styles': patch
---

The package no longer ships the 39 token source files that none of its exports name (the DTCG
tokens and resolvers it builds its CSS from). They are read from `packages/design/tokens`, where
they are written. Every export, stylesheet and generated value is unchanged.
