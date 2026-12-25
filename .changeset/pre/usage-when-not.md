---
'@atom63/design': patch
'@atom63/cli': patch
---

Every component spec now says when to use the component and, apart from it, where something else fits
better: `usage.when` is the situation, `usage.whenNot` lists each case with the component or the words to
use instead, and `usage.guidance` is how to use it well. `atom63 component <slug>` shows them, and its
JSON carries `whenNot`.
