---
'@atom63/ui-react': patch
'@atom63/design': patch
---

ScrollableList is now drawn from a recipe: its edge controls show while there is more that way,
its chevron chip's frosted glass, and the drag cursors. A recipe part that is another component
can now set that component's slots (the binding names the part's `slotPrefix`), so the chip sets
the Button's slots and Button's recipe draws from them. Recipe expressions gain the `grab`,
`grabbing`, `default` and `round` keywords, which moves Chart's round line joins and caps into its
recipe. No computed style changes.
