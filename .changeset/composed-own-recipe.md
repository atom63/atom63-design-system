---
'@atom63/design': patch
'@atom63/ui-react': patch
---

A component that composes another may now carry a recipe of its own for what the composed one does not draw. Toolbar (its gaps), NumberField (its tabular figures and alignment, with a new external `stepless` state) and CopyButton (the success check, its stroke delay and the glyph scale) now draw from recipes; their stylesheets are generated. CopyButton's glyph now shrinks while pressed under a fine pointer, as its spec's state precedence says: before, the hover scale won over the press scale.
