---
'@atom63/ui-react': patch
'@atom63/styles': patch
---

Switch draws its off state as a filled grey track with no outline, so off and on are the same pill in two colours. The track keeps 3:1 against the surface (WCAG 1.4.11) with `--a63-border-input`, and Terminal sets a neutral `--a63-selection-track-off` so an off switch no longer reads as on in the phosphor colour. Fixes #422.
