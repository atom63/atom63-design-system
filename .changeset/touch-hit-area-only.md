---
'@atom63/styles': minor
'@atom63/ui-react': minor
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

Touch input adds hit area; it no longer changes what is drawn (decision 2026-12-14). On a coarse
pointer or under `data-a63-input="touch"`, `--a63-control-min-size` and `--a63-row-min-size` now keep
their design-language values (24px on the web, 32px and 44px in the iOS language and on the phone form
factor); only `--a63-control-min-target*` and the new `--a63-row-min-target` grow to 44px. Web menus,
sidebars, tabs, segmented controls, sliders, breadcrumbs, checkboxes and radios on a phone now match
their fine-pointer size, and reach 44px through invisible hit areas instead: a centred `::before` on
compact controls, a hit layer across the slider track, and menu rows that share the gap between them.
A SegmentedControl track scrolls only while its segments overflow it (`data-scrollable`), so its
segments' hit areas can reach past it. The iOS design language now owns its 32px controls and 44px rows
on every pointer.
A ConnectedPanel now clips only sideways, so its trigger keeps its web row height on touch and reaches
44px through the same overhanging hit area (upward only while the panel is open).
