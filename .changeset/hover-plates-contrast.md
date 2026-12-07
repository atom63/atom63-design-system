---
'@atom63/styles': patch
---

The hover and selection plate (`--a63-surface-control-hover`) keeps its tint toward the brand, but its lightness is now clamped: at least 0.94 in light mode, at most 0.32 in dark mode and 0.24 in terminal dark. On tinted surfaces and strong brands the plate is lighter (light) or darker (dark) than before, so text, accents, danger borders and the focus ring drawn on menu, sidebar, command, toggle and ghost-button highlights keep their contrast. The dark outline button's rest and hover fills cap the control border's lightness at 0.38, so its label keeps 4.5:1. The untinted light plate is a touch lighter, the untinted dark plate a touch darker, and the terminal dark plate and outline fills noticeably darker.
