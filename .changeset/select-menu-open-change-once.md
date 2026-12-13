---
'@atom63/ui-react': patch
---

`Select` and `DropdownMenu` report each open change once. A press outside an open select or menu reported its close twice in a browser (`outside-press`, then `focus-out`); `onOpenChange` now hears it once. `Select` is now a component of its own around Base UI's root, with the same props.
