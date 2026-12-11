---
'@atom63/styles': patch
---

The recipe cell checks (`src/recipe-cells/cells.ts`) read box sizes after layout, unitless line heights as numbers, a zero letter or word spacing as `0px`, and parts drawn as pseudo-elements. No token or stylesheet changes.
