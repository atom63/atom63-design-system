# @atom63/eslint-plugin

ESLint rules that keep screen code on the Atom63 design system. A rule's message says what to use
instead, so a person or a coding agent can fix it in the same pass.

The rules report what the design system's own checks find: `check:craft` and the replication
benchmark call the same functions (`src/core`), so a consumer's lint and the benchmark's escape
count agree.

Not published yet. It runs inside this repository while the first rules settle.

```js
// eslint.config.js
import atom63 from '@atom63/eslint-plugin'

export default [atom63.configs.recommended]
```

Oxlint loads it as a JS plugin: `"jsPlugins": ["@atom63/eslint-plugin"]`.

## Rules

| Rule | Reports |
| --- | --- |
| `no-raw-control` | An interactive HTML element (`<button>`, `<a>`, `<input>`, …) where the system has a component. An element passed as a component's `render` prop passes. |
