---
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/ui-react': patch
---

In the macOS theme an icon button is square at every size and density, and a group with one tool in a window's toolbar sits on a circle instead of an upright oval. The tools at the ends of a group follow its round ends whatever their size. `--a63-window-tools-padding-inline` is gone: the inset follows from `--a63-window-tools-height`.
