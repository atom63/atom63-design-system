---
'@atom63/ui-react': patch
'@atom63/design': patch
---

Frame draws its tray, panels, border weights and panel text from a recipe. Its private
`--a63-frame-pad` and `--a63-frame-radius` become the recipe slots `--frame-pad` and `--frame-radius`;
the `--a63-frame-border-style` and `--a63-frame-border-width` skin levers are unchanged. No computed
style changes.
