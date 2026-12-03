---
'@atom63/ui-react': patch
---

Keep the label weight of the active Tabs tab in the `attached` variant. It was drawn at 600 while
the others stayed at 500, so selecting a tab widened its label and pushed the tabs after it. The
fill already marks the selection, so the label now keeps its weight.
