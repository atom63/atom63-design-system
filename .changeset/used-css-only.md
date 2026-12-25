---
'@atom63/styles': patch
'@atom63/create': patch
'@atom63/cli': patch
---

Add `@atom63/styles/vite`, an optional Vite plugin that ships only the CSS an app uses: the components its JavaScript names, in the themes it lists (`atom63Styles({ themes: ['modern'] })`). The starters set it up. Nothing changes for an app that does not add it.
