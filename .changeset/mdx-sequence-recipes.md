---
'@atom63/mdx': patch
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/styles': patch
---

Recipes can name a container step (`when.container`, the steps in `packages/design/policies/containers.json`, which match Tailwind's container queries) and print the rule inside that `@container` query; golden cells come again at each step (`…@cq-md`) and are checked inside a query container of that width. Steps, Timeline and the sequence they share now draw from the `mdx-steps`, `mdx-timeline` and `mdx-sequence` recipes instead of Tailwind utilities; nothing renders differently.
