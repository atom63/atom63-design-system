---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
'@atom63/design': patch
---

Chart is now drawn from a recipe. The recipe holds the figure's text and the plot height in each
size, the legend and axis text, the gridlines, baseline, band and guide, each series' bar, line,
area (with the stronger tone when stacked) and dot, the tooltip's overlay surface and its text,
the empty message and the plot's focus ring. The contract now lists the plot's `focus-visible`
state. Each part keeps the weight of one class, so a caller's class on a part still overrides it,
and no computed style changes.
