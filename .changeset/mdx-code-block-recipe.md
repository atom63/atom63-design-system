---
'@atom63/mdx': patch
'@atom63/design': patch
---

CodeBlock draws from a recipe (`mdx-code-block`): its header labels, panel, body, embedded viewport, code type, lines, line numbers and the embedded copy control's reveal. Shiki's light or dark colour is now picked with `light-dark()` from the colour scheme instead of a `dark:` branch, line numbers take the tertiary text token instead of secondary at 40% opacity, and the copy control keeps the Button's own `icon-sm` size.
