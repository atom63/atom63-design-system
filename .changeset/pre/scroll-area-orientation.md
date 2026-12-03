---
'@atom63/ui-react': minor
---

ScrollArea takes the `orientation` its contract already listed (`'vertical' | 'horizontal' | 'both'`, default `'both'`). A vertical area keeps its content as wide as the viewport, so prose wraps and a wide child scrolls inside its own box instead of widening every line, and it shows only the vertical scrollbar. CommandPanel, the Sheet body, the Autocomplete list and the appearance menu now scroll vertically, so long items truncate on a phone instead of pushing the panel wider than the screen.
