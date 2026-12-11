---
'@atom63/eslint-plugin': patch
---

`no-deprecated-value` now applies a contract's deprecated aliases only to the parts that take them (the parts whose source resolves the alias, with their exported aliases), not to every component whose name starts with the contract's. `<AlertDialogAction variant="destructive">` and `<AlertDialogCancel size="default">`, which take Button's values, are no longer reported or rewritten to an invalid value (#698).
