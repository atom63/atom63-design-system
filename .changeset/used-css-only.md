---
'@atom63/styles': patch
'@atom63/create': patch
'@atom63/cli': patch
---

Add `@atom63/styles/vite`, an optional Vite plugin that ships only the CSS an app uses: the components its JavaScript names, in the themes it lists (`atom63Styles({ themes: ['modern'] })`, or every theme when it lists none). It needs Vite 8. The starters set it up with every theme. Nothing changes for an app that does not add it.
