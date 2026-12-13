---
'@atom63/eslint-plugin': patch
---

`single-primary` reads its budget from the design system's composition policies (`packages/design/policies/composition.json`) instead of a constant. Behaviour is unchanged: one primary Button per view.
