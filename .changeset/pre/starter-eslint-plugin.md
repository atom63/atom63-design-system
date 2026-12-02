---
'@atom63/create': patch
'@atom63/cli': patch
---

New projects get `pnpm lint`: an `eslint.config.js` with the `@atom63/eslint-plugin` rules, which start as warnings (`migrate`) so a fresh app lints clean and every finding names what to use instead. The auth card template renders its `h1` through a render function, so a project that copies it no longer needs a `jsx-a11y` disable comment, which broke ESLint in projects without that plugin.
