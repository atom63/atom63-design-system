---
"@atom63/styles": minor
"@atom63/ui-react": minor
"@atom63/eslint-plugin": minor
"@atom63/design": patch
"@atom63/cli": patch
"@atom63/create": patch
---

The browser's own scrollbar no longer shows a grey track.

- `@atom63/styles`: a box that scrolls without `ScrollArea` draws the same bar as `ScrollArea`: its thumb, no track, and the theme's own bar in Retro and Aqua. Before, every such bar had a grey track. Where scrollbars take room (Windows, a Mac with a mouse), Chrome, Edge and Safari draw no arrows either.
- `@atom63/ui-react`: `UIProvider`, `Atom63Theme` and the provider from `createThemeProvider` stamp `data-a63-scrollbars` (`classic` or `overlay`) on `<html>`, which the stylesheet reads. An app with none of them gets the thumb without a track, but keeps the arrows on Windows. A wide `Table` scrolls with the same bar.
- `@atom63/eslint-plugin`: new `native-scroll` rule, an error in `recommended`, also in `atom63-craft-css`. It flags `overflow-auto`, `overflow-scroll` and `overflow: auto` where the bar is not hidden (`scrollbar-none`, `scrollbar-width: none`) or drawn by `scrollbar-reveal`. Use `ScrollArea`.
- `@atom63/cli`: new agent rule `scroll-area`.
- `@atom63/create`: the starters pass the new rule.
