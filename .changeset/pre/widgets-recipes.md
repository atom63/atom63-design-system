---
'@atom63/ui-react': minor
'@atom63/design': minor
'@atom63/ui-foundation': minor
---

Draw every widget component from a recipe in `@atom63/design`: WidgetText, WidgetSurface, WidgetCard, WidgetAvatar, WidgetStateFeedback, the hosted shell, WidgetImage, the type and inset ramp, and WidgetGrid each have a component spec, a recipe and golden cells.

- The components no longer write design values inline: type, insets and the chrome icon come from the ramp classes (`widgetTypeClass`, `widgetInsetClass`, the new `widgetChromeIconClass`), and the TypeScript ramps (`WIDGET_TYPE_RAMP`, `WIDGET_BODY_INSET`, `WIDGET_BODY_GAP`) are generated from the same recipe. Two designed values that the inline styles used to hide now draw: the compact state's title and description leading (1.25 and 1.375) and the error fallback's space-3 gap.
- WidgetGrid draws its grid from `widget-grid.css`; its `columns` and `gap` props only override `--widget-cols` and `--widget-gap`.
- `WidgetTextTone` is `neutral | muted`; `default` is a deprecated alias of `neutral`. The `displayCompact` ramp role is now `display-compact`; `displayCompact` is a deprecated alias (`widgetTypeRole`).
- Recipes gain `axisEnvironments` (an axis value that sets a design-system environment on the root, such as WidgetStateFeedback's compact density, computes its cells in it) and `portalParts`.
