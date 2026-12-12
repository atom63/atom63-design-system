---
'@atom63/ui-react': patch
---

Calendar's stylesheet is now generated from its recipe in `packages/design` (ADR 0010): the cell size, caption, nav buttons, caption dropdown, weekdays and each date in every state (hover, focus, today, selected, the range ends and middle, outside, disabled). The structure (the month layout, the caption row and nav, the cell grid, the native select, the day button's box, the today dot's box, motion) stays hand-written in `calendar.native.css`. The private `--cell-size` property is renamed `--calendar-cell-size`; computed styles are unchanged.
