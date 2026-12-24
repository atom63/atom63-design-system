---
'@atom63/design': minor
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/create': patch
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

The theme gives the default and the user's choice wins: every personalization axis now works in every theme.

- The font axis takes a new value, `theme`, which is the default and keeps the theme's own faces. `sans`, `serif`,
  `mono` and `pixel` are the user's choice and reach every control in every theme, so Terminal can be set in a serif.
  **Set `font: 'theme'` in your `defaultState`**: a stored or default `sans` now also changes Terminal's controls to sans.
- Surface tint and translucent panels reach the page and panel fills of Aqua and Terminal. At 0% and solid, both themes
  look as before, apart from Aqua's dark page, one point less blue.
- `AppearancePanel` offers "Theme" as the first font.
