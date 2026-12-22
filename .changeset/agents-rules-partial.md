---
'@atom63/cli': patch
'@atom63/design': patch
---

Agent rules can mark a check as `partial`, when it catches only part of the rule. The generated AGENTS.md section
keeps the reason for those rules (the category palette and the fluid layout rule) and for every rule in the docs
variant, which has no `atom63 rules` to look it up in. Checked rules now name "the craft rules" (in
`@atom63/eslint-plugin` for the docs variant) instead of `check:craft`, which only this repo runs.
