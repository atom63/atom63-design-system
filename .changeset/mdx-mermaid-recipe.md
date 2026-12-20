---
'@atom63/mdx': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
---

MermaidDiagram draws from a recipe in `packages/design` (`mdx-mermaid`): header, titles, zoom readout, stage, canvas, diagram box, parse error and rendering note. The zoom controls are muted ghost buttons (`tone="muted"`), resting in the secondary colour and reaching full contrast on hover and focus, as the system's secondary header actions do. The stage's focus ring takes the control ring width, and the canvas's zoom and pan transition uses the fast duration and the standard ease tokens. Two border-colour rules that never applied (the Frame's own rules win) are dropped.
