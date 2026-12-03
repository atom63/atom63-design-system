---
'@atom63/ui-react': patch
---

VideoModal's full-screen trigger no longer nests a button inside a button, and shows itself with a focus ring to keyboard users instead of only on hover. Sheet and Command fall back to the same stacking values as Dialog and Drawer when the foundation is missing, and the appearance menu now stacks at the popover layer, above modals.
