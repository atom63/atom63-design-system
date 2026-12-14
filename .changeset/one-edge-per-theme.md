---
'@atom63/styles': minor
---

Each theme draws a surface's edge once. Aqua surfaces drop their border and keep the gel drop shadow; Retro surfaces keep the 2px outset bevel and drop the outer bevel shadow (the inset light and shade stay); Terminal surfaces keep their border and drop the inner accent ring. Cards, frames, panels, alerts, tabs and empty states follow, since they read `--a63-surface-border-width` and `--a63-surface-shadow`.
