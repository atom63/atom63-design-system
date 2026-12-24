---
"@atom63/design": patch
"@atom63/styles": patch
"@atom63/ui-foundation": patch
"@atom63/ui-react": patch
"@atom63/cli": patch
"@atom63/eslint-plugin": patch
---

Retro: filled Buttons draw their bevel at the edge. A 2px border in the fill colour used to push the inset bevel inwards, which left a second ring that round buttons showed as crescents. The hard drop under controls is lighter too, so the bevel and its shadow no longer read as one thick band. The theme-private `--retro-bevel-drop-soft` is gone; `--retro-bevel-drop` takes its value.

ButtonGroup: quiet members (secondary, outline, ghost, link) keep the control border width in every theme. In Aqua a run of secondary Buttons had lost its outline and seams.
