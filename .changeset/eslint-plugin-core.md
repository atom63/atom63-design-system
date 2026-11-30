---
---

Move the craft rules and the replication escape finder into a new private package, `@atom63/eslint-plugin`, with its first rule, `no-raw-control`. `check:craft`, the replication benchmark and the vibe measures import the same functions from there, and their output is unchanged.
