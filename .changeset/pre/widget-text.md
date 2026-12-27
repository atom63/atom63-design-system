---
'@atom63/ui-react': patch
'@atom63/create': patch
'@atom63/cli': patch
---

Add `WidgetText` to `@atom63/ui-react/widgets/primitives`: text on the widget type ramp (`variant="display"`, `"label"`, …) that sizes itself in widget units from the enclosing card, takes `tone="muted"` for the secondary text color, and renders another element through `render` (a router link). Use it instead of spreading `widgetTypeStyle()` into a `style` prop. The portfolio starter's widget board now uses it, with no inline styles left.
