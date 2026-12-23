---
'@atom63/design': patch
'@atom63/ui-react': patch
'@atom63/mdx': patch
'@atom63/widgets': patch
---

Text keeps its weight in every app font. Section titles, option labels, values, dialog titles, table
headers, prose headings and the widget type ramp wrote their weight as a number, so with the pixel
font (Retro) they stayed at 500 or 600, too thin to read beside text at 800. They now read
`--font-weight-*`. Nothing changes in the sans, serif and mono fonts. `widgetTypeStyle` returns the
weight as a `var()`, and each `WIDGET_TYPE_RAMP` role names its token in `weightVar`.
