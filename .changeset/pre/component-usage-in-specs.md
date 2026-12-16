---
'@atom63/design': patch
---

Every component spec gains a `usage` block: a one-sentence summary, when to use the component and what to use instead, a line for each contract value that needs a reason to pick it, and the related components. `generated/component-usage.json` carries them for every component, so a renderer, the Figma projection or an agent reads the same guidance the docs site shows. `check:completeness` fails on a related component with no spec, or a line for a size, state or variant the contract does not list.
