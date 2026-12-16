---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
'@atom63/design': patch
---

ConnectedPanel draws its surface in both variants (the panel surface by default; the outline
control while closed and the muted well while open in the button-group variant), the trigger's
hover fill, focus ring offset and the colours of its icon, label and chevron, the panel's
hairlines, and the title and description type from a recipe. The contract now lists the variants
(`connectedPanelVariants`, `defaultVariant: 'default'`), and `ConnectedPanelVariant` comes from
`@atom63/ui-foundation`. A disabled trigger no longer takes the hover fill under the pointer,
matching Button. Each part keeps the weight of one class, so a caller's class on a part still
overrides it. No other computed style changes.
