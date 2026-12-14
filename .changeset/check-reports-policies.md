---
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

`atom63 check` reports the composition policies: each policy's budget, with the lint findings that break it, or a note that only a render or a review holds it, so a pass never claims a budget it did not test. `@atom63/eslint-plugin` exports the policies as `@atom63/eslint-plugin/core/policies`.
