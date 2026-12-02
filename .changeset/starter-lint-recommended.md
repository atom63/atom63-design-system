---
'@atom63/create': patch
---

New projects lint with `atom63.configs.recommended`: the Atom63 rules are errors. Every starter now lints with no findings, so a fresh project starts clean and a new finding fails `pnpm lint`. The config comment points to `configs.migrate` and the baseline for bringing in code that has findings.
