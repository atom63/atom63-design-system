---
'@atom63/ui-react': patch
---

Input's and InputGroup's stylesheet is now generated from its recipe in `packages/design` (ADR 0010): the shared recessed-field box per variant and size, in every state, and the group's addons and text. The structure (layout, the tap floor, the text field, placeholder, autofill and type polish, the unstyled form, the group's addon and block layout, the in-field button, side surfaces and reduced motion) stays hand-written in `input.native.css`. Its private custom properties are renamed `--input-*`; a composing component still sets the radius with `--field-radius` (ChatComposer does). Computed styles are unchanged, except that a filled Input marked invalid on its text field (`aria-invalid`) now takes the danger focus border while focused, as one marked on its box does.
