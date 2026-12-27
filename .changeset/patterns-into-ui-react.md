---
'@atom63/ui-react': minor
'@atom63/create': patch
'@atom63/cli': patch
'@atom63/design': patch
---

The inform and widget packages are now entries of `@atom63/ui-react`, next to a new `./desktop` (an app's window and commands). `@atom63/inform` and `@atom63/widgets` get no more releases. All three entries are beta and stay out of the root, so an app that does not import them does not ship them.

To move, rename the imports; every entry keeps its name and exports, but for `cn`:

- `@atom63/inform` is `@atom63/ui-react/inform`, with `/react`, `/surfaces`, `/updates` and `/vite` after it. `@atom63/inform/styles.css` is `@atom63/ui-react/inform.css`.
- `@atom63/widgets` is `@atom63/ui-react/widgets`, with `/primitives`, `/state` and `/runtime` after it. `@atom63/widgets/styles.css` is `@atom63/ui-react/widgets.css`, and `@atom63/widgets/tailwind.css` is `@atom63/ui-react/widgets/tailwind.css`.
- `cn` and `ClassValue` are gone from the widgets entry: use `cn` from `@atom63/ui-react`.

Remove `@atom63/inform` and `@atom63/widgets` from `package.json`. Their components now say `'use client'`, so a server component can render them.
