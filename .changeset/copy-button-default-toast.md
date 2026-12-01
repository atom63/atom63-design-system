---
'@atom63/ui-react': patch
---

`CopyButton` now toasts "Copied to clipboard" when no `successMessage` is passed. It used to build the message from `label`, which read as "Copy code copied to clipboard" for a button labelled "Copy code".
