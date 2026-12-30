---
'@atom63/ui-react': patch
'@atom63/design': patch
'@atom63/cli': patch
---

Fix what the optical pass found: an `AlertDialog` title of several lines has room between them, the label and the note of
an `Item` group start where the words of its rows do, and the icon of `InformDialog` stands on the middle of its title.
`atom63 optical` has two more rules: `leading`, lines of text too close to each other, and `placed`, a dialog off the
middle of the app window it belongs to.
