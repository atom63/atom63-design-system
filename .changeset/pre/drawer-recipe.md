---
'@atom63/design': patch
'@atom63/ui-react': patch
---

Drawer is drawn from a recipe: the panel's surface, edge, frost, shadow and corners, the side
drawer's width, the scrim, the grab handle, the header, body, footer, title and description. The
header of a top or bottom drawer now sets at the start from the medium viewport up, as a side
drawer's and a dialog's do; the rule that meant to do so never applied, because it weighed less
than the centring rule. A cell at a viewport step reads the tokens at that width, so the golden
cells hold the type scale's larger steps there.
