---
"@atom63/design": patch
"@atom63/styles": patch
"@atom63/ui-foundation": patch
"@atom63/ui-react": patch
"@atom63/cli": patch
---

The trays of the personalization panel (`VisualChoiceControl`, `SwatchTokenControl`) take the theme's surface corner, as `Card` does. In Aqua they draw 8px like the cards beside them, instead of 14px. The other themes look as before.

New public token `--a63-glass-radius`: the corner of a wide piece of glass that floats on its own, such as a dock or a control tile. It is `--radius-3xl`, and in Aqua `--radius-sm`, so the glass is as square as the windows beside it.
