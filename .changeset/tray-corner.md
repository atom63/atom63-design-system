---
"@atom63/design": patch
"@atom63/ui-react": patch
---

The trays of the personalization panel (`VisualChoiceControl`, `SwatchTokenControl`) take the theme's surface corner, as `Card` does. In Aqua they draw 8px like the cards beside them, instead of 14px. The other themes look as before.
