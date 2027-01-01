---
'@atom63/ui-react': patch
'@atom63/design': patch
---

The system and the theme are two choices everywhere. The Theme section of `AppearancePanel` and `AppearanceMenu` offers `Match system`, the look of the chosen system, in place of macOS and Windows, and the System section now comes before it.

- `PersonalizationState` takes `theme: 'system'` and `os: 'auto'` (the visitor's own computer: Windows on a Windows PC, macOS on everything else). `applyPersonalization` stamps the look and system they stand for.
- New exports: `THEME_CHOICES`, `resolveTheme`, `resolveOs`, `themeChoice`, `isSystemLook`, `ThemeChoice` and `OsChoice`. `THEME_OPTIONS` still lists every theme by name.
- A saved `macos` or `windows` theme keeps its look.
- A name too long for its `VisualChoiceControl` card takes a second line instead of being cut.

Breaking in types: `state.theme` is a `ThemeChoice` and `state.os` an `OsChoice`, and `setTheme` and `setOs` take them. Code that reads the theme's name calls `resolveTheme(state)`. To follow the visitor's computer, set `os: 'auto'` in your `defaultState`; the controller then reads a `macos` stored as the old default as `auto`.
