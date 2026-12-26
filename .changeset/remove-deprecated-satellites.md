---
'@atom63/widgets': minor
'@atom63/mdx': minor
'@atom63/inform': minor
---

Remove the deprecated names of the widget, MDX and inform packages:

- widgets: the style helpers give way to the class helpers and the widget-unit utilities. `widgetTypeStyle` is `widgetTypeClass`, `widgetInsetStyle` is `widgetInsetClass`, `widgetClampRelief` is `widgetClampReliefClass`, `widgetChromeIconStyle` is `widgetChromeIconClass`, and `wuStyle.gap(6)` is `gap-wu-6` from `@atom63/widgets/tailwind.css`. `wuMerge`, `WIDGET_BODY_INSET_CLASS`, `widgetTypeRole` and the types `WidgetTypeRole`, `WidgetTypeRampRoleInput`, `WidgetTypeStyleOptions` and `WidgetTextToneInput` are gone. The ramp role `displayCompact` is `display-compact`, and WidgetText `tone="default"` is `"neutral"`.
- mdx: `PhotoSwipeGallery`, `PhotoSwipeImage` and `usePhotoSwipe` give way to `FigureLightboxHost`, mounted once, and `FigureLightboxTrigger`. The type `PhotoSwipeImageData` stays.
- inform: the severity `danger` is `error`; `informSeverity` and `InformSeverityInput` are gone.
