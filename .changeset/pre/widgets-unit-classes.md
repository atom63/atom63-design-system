---
'@atom63/ui-react': minor
---

Widget units no longer need a `style` prop, so widget content passes `atom63/no-inline-style` (#543).

- `widgetTypeClass(role, size)`, `widgetInsetClass(size, mode, options)` and `widgetClampReliefClass(content)` return classes from `@atom63/ui-react/widgets.css` that compute exactly what `widgetTypeStyle`, `widgetInsetStyle` and `widgetClampRelief` did. The classes sit in the `components` layer, so a utility in the same `className` (`font-medium`, `leading-none`, `pb-0`, `gap-2`) now overrides one property, where the inline style used to win.
- The new `@atom63/ui-react/widgets/tailwind.css` adds Tailwind v4 utilities that take a design-px count: `p-wu-16`, `px-wu-*`, `py-wu-*`, `pt-wu-*`, `pb-wu-*`, `ps-wu-*`, `pe-wu-*`, `gap-wu-6`, `gap-x-wu-*`, `gap-y-wu-*`, the matching `m*-wu-*` margins, `size-wu-*`, `w-wu-*`, `h-wu-*`, `rounded-wu-*`, and `text-wu-20` with `text-wu-14/12` for a size floored at 12 CSS px. Import it after `tailwindcss`.
- `widgetTypeStyle`, `widgetInsetStyle`, `widgetClampRelief`, `wuStyle` and `wuMerge` are deprecated and keep working. The Widgets docs page maps each one to its replacement: `wuStyle.gap(6)` is `gap-wu-6`, `wuStyle.mr(3)` is `me-wu-3`, `widgetTypeStyle(role, size, { weight: 500 })` is `cn(widgetTypeClass(role, size), 'font-medium')`.
