---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

Steps' stylesheet is now generated from its recipe in `packages/design` (ADR 0010). It draws the same: no computed-style difference in every variant and tone, for done, current and to-do steps, under forced colours, in every look. `stepsContract` gains `defaultStepState: 'todo'`, the state a step's recipe starts from.
