---
'@atom63/cli': patch
---

`atom63 token` says whether a token is public (with its shadcn role and whether it is read-only) or internal, and token search results mark public tokens. Rule 4 of `atom63 rules` now says to read and set only public tokens outside the design-system components, checked by the new `internal-token` craft rule.
