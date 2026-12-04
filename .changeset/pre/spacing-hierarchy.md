---
'@atom63/styles': minor
'@atom63/cli': minor
'@atom63/eslint-plugin': patch
---

Add the spacing hierarchy as a foundation. `--a63-spacing-tight` (4), `-item` (8), `-group` (16), `-section` (24) and `-inset` (16) join the public tier as a read-only `spacing` group, follow density, and are Tailwind spacing keys (`gap-item`, `p-inset`, `space-y-section`). The new Spacing docs page and rule 18 of `atom63 rules` set spacing in two passes: whole steps first, then an optical pass measured ink to ink, with corrections in whole 4px steps so the result still lands on the ladder. The new `atom63 spacing <screenshot.png>` command measures the ink gaps of a screenshot and flags any more than 2px from its step.
