---
'@atom63/ui-react': patch
'@atom63/cli': patch
---

`AppearanceMenu` has its own entry, `@atom63/ui-react/theme/appearance-menu`, so an app can `lazy()`-load the panel and
still apply stored choices at startup. The theme entry is now built one file per module: with the menu lazy, a Vite app
that imports `createThemeProvider` and `applyPersonalization` pays about 2 kB gzip at startup instead of 45.
`@atom63/ui-react/theme` still exports the menu.
