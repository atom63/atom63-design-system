---
'@atom63/ui-foundation': minor
'@atom63/ui-react': patch
'@atom63/styles': patch
'@atom63/create': patch
---

Themes come from a registry of folders: each theme is `packages/design/tokens/themes/<id>/` (`theme.json` with its name, summary, default and mode split; `theme.resolver.json`; `theme.native.css`), and every list of themes is generated from those folders. `@atom63/ui-foundation` exports `themeRegistry`, `themeIds` and `defaultThemeId`, which set the `theme` personalization axis; `THEME_OPTIONS` in `@atom63/ui-react/theme` and the starter's theme picker read their labels from it. `@atom63/styles` generates `./themes` and the `./themes/<id>` exports from the folders; `./themes` now imports retro before terminal (the registry order). No theme's values change.
