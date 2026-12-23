---
'@atom63/cli': patch
---

The generated `atom63:agents` AGENTS.md section is shorter. A rule that `check:craft` enforces now names its checks
instead of its reason, since the check reports what is wrong when it fires. Judgement rules keep their reasons, and
`atom63 rules` still prints every rule with its reason and how it is checked.
