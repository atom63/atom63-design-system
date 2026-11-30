---
'@atom63/ui-react': patch
'@atom63/inform': patch
'@atom63/mdx': patch
'@atom63/widgets': patch
'@atom63/styles': patch
'@atom63/create': patch
---

- The React and React DOM peer range is now `^19.2.0`. The components already needed React 19.2 (a dependency imports `Activity`), so an app on React 19.1, such as Next.js 15, failed to build with no warning at install.
- `@atom63/styles` sets `color-scheme` with the mode, on the page and on nested light and dark scopes, so date pickers, native select options and autofill turn dark with the tokens.
- The `@atom63/create` starter stamps the mode and theme on `<html>` and sets the stored mode before the first paint, so dialogs, menus and toasts follow dark mode and the page no longer flashes light.
