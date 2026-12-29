# @atom63/eslint-plugin

ESLint rules that keep screen code on the Atom63 design system. A rule's message says what to use
instead, so a person or a coding agent can fix it in the same pass.

The rules report what the design system's own checks find: `check:craft` and the replication
benchmark call the same functions (`src/core`), so a consumer's lint and the benchmark's escape
count agree.

Published on npm under the `beta` tag: `pnpm add -D @atom63/eslint-plugin@beta`.

```js
// eslint.config.js
import atom63 from '@atom63/eslint-plugin'

export default [...atom63.configs.recommended]
```

Oxlint loads it as a JS plugin. There the rules are named `@atom63/<rule>`, and Oxlint takes no
shareable config from a plugin, so list the rules you want:

```json
{
  "jsPlugins": ["@atom63/eslint-plugin"],
  "rules": { "@atom63/no-raw-control": "warn", "@atom63/no-deprecated-value": "error" }
}
```

`test/oxlint.test.mjs` runs both linters over the same fixture and expects the same findings.

## Configs

- `recommended`: the craft and escape rules as errors; the two Button warnings,
  `internal-primitive`, `raw-z-index`, `raw-motion` and `raw-shadow` as warnings. Pair
  it with a baseline so an existing codebase passes today and can only get better.
- `strict`: every rule as an error.
- `migrate`: every rule as a warning, for a first look at a codebase before any baseline exists.

Each config is an array: the craft rules apply to `js/jsx/mjs/ts/tsx/mts` files, the JSX rules to
`jsx/tsx`.

The craft rules read every string in a script as a possible class list, except a string that names
something: the value of an `id`, `key` or `name` (`id: 'ease-in-out'`) and a key read out of a map
(`tokens['text-primary']`). A curve or token name kept as data needs no `craft-allow` comment.

## Rules

| Rule                    | Reports                                                                                                                                                                                                                                                                                                                            | Same as                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `no-raw-control`        | An interactive HTML element (`<button>`, `<a>`, `<input>`, …) where the system has a component. An element passed as a component's `render` prop passes, and so does one that only spreads the props it is given (`<a {...props} />`).                                                                                             | replication `raw-control`        |
| `no-component-override` | A `className` on an Atom63 component that repaints, resizes or reshapes what its recipe owns. `Atom63Theme` and `UIProvider` draw no recipe and pass.                                                                                                                                                                              | replication `component-override` |
| `no-reach-in-selector`  | A Tailwind arbitrary variant (`[&_svg]:`, `has-[…]:`) that styles markup from outside. State variants such as `data-[selected]:` and `aria-[current=page]:` read the element's own attributes and pass.                                                                                                                            | replication `arbitrary-selector` |
| `no-raw-value`          | An arbitrary value (`p-[13px]`, `bg-[#123]`) that is not a token. Grid tracks, aspect ratios and transition properties with no length or colour (`grid-cols-[auto_1fr]`, `transition-[flex-grow]`) pass.                                                                                                                                                                            | replication `arbitrary-value`    |
| `no-inline-style`       | A `style` prop.                                                                                                                                                                                                                                                                                                                    | replication `inline-style`       |
| `raw-color`             | A literal colour or colour keyword.                                                                                                                                                                                                                                                                                                | `check:craft`                    |
| `physical-properties`   | `left`/`right` properties and utilities where a logical one exists.                                                                                                                                                                                                                                                                | `check:craft`                    |
| `focus-visible`         | A focus style on `:focus` instead of `:focus-visible`.                                                                                                                                                                                                                                                                             | `check:craft`                    |
| `focus-ring-outline`    | A focus ring drawn with `box-shadow` or `ring-*`.                                                                                                                                                                                                                                                                                  | `check:craft`                    |
| `mode-branch`           | Code that branches on light or dark mode.                                                                                                                                                                                                                                                                                          | `check:craft`                    |
| `unknown-token`         | An `--a63-*` name the token manifest does not have.                                                                                                                                                                                                                                                                                | `check:craft`                    |
| `token-role`            | A text token used as a fill, or a fill token as text.                                                                                                                                                                                                                                                                              | `check:craft`                    |
| `internal-token`        | An internal token read or written outside the design system. The message names the public token with the same value (`--a63-overlay-shadow` → `--a63-elevation-3`), which `--fix` swaps in for a read, or else the closest public choice, whose value differs.                                                                     | `check:craft`                    |
| `internal-primitive`    | An internal token outside the `--a63-` prefix (`--color-red-500`, `--z-layer-modal`, `--duration-167`) or a numbered status-ramp utility (`bg-danger-500`). Suggests and fixes like `internal-token` (`--z-layer-sticky` → `--a63-layer-sticky`). A warning in `recommended` until the next major, when it joins `internal-token`. | `check:craft`                    |
| `grid-columns`          | A `grid` or `inline-grid` with no base column template (`grid gap-4 md:grid-cols-2`). Its implicit `auto` column sizes to its content, so a wide image or long word widens the page; WebKit on iPhone does this even with `max-width: 100%`. Add `grid-cols-1`.                                                                    | `check:craft`                    |
| `native-scroll`         | A box that scrolls with the browser's own scrollbar (`overflow-auto`, `overflow-y-scroll`) instead of `ScrollArea`. The bar takes room on Windows, and most Macs and headless screenshots hide it. A box that hides its bar (`scrollbar-none`, `[scrollbar-width:none]`) or has `scrollbar-reveal` passes. | `check:craft` |
| `raw-z-index`           | A z-index past ±10 (`z-50`, `z-[959]`) instead of a public layer (`z-popover`, `z-modal`). A small z-index inside a component passes. A warning in `recommended`.                                                                                                                                                                  | `check:craft`                    |
| `raw-motion`            | A literal duration or curve (`duration-300`, `ease-out`, `duration-[250ms]`) instead of `duration-normal`, `ease-standard` and the other public motion utilities. A warning in `recommended`.                                                                                                                                      | `check:craft`                    |
| `raw-shadow`            | A drop shadow from the Tailwind scale (`shadow-lg`, `drop-shadow-sm`) or with a literal blur (`shadow-[0_8px_24px_…]`) instead of an elevation (`shadow-elevation-3`). A hairline with no blur passes. A warning in `recommended`.                                                                                                 | `check:craft`                    |
| `no-deprecated-value`   | A contract axis value that is a deprecated alias, the old name of a renamed value. Autofixes.                                                                                                                                                                                                                                      | contracts `deprecatedAliases`    |
| `single-primary`        | More than one `variant="primary"` Button in a file.                                                                                                                                                                                                                                                                                | vibe `multiple-primary`          |
| `ghost-needs-tone`      | A `variant="ghost"` Button with no `tone`.                                                                                                                                                                                                                                                                                         | vibe `ghost-without-tone`        |
| `icon-button-label`     | An icon-only control (`<Button size="icon…">`, any `…IconButton`) with no `aria-label`, `aria-labelledby`, `title` or text inside.                                                                                                                                                                                                 | axe `button-name`                |
| `complete-composition`  | A composition missing a part its contract requires (`DialogContent` with no `DialogTitle`, `Tabs` with no `TabsList`). Subtrees that may hold the part (`{children}`, your own components) pass.                                                                                                                                     | contracts `requiredParts`        |
| `part-within-root`      | A part placed outside the root its recipe styles it under (`AlertDialogHeader` inside a hand-built `DialogPrimitive.Popup`, `CardTitle` inside a `DialogContent`); it renders unstyled. Parts with only DOM or your own components around them pass. For a dialog scoped to one region, use `AlertDialog`'s `container`. | recipe bindings |

## Baseline

Every rule takes `{ baseline: { "<path from cwd>": <count> } }`. A file at or under its count reports
nothing; a file over it reports every finding. `atom63-lint-baseline` writes the object from ESLint
JSON output, so a codebase can turn the rules on and only shrink the numbers:

```sh
eslint -f json . | atom63-lint-baseline > atom63-baseline.json
```

## Stylesheets

ESLint reads scripts only. `atom63-craft-css` holds a project's `.css` files to the same craft rules,
with the scanner the design system runs on its own CSS, plus `raw-radius` (a literal corner radius
such as `999px`; use `var(--radius-full)`):

```sh
atom63-craft-css src                               # report and exit 1 on findings
atom63-craft-css src --baseline atom63-css-baseline.json --write-baseline
atom63-craft-css src --baseline atom63-css-baseline.json
atom63-craft-css src --fix                         # swap internal reads for same-value public tokens
```

`atom63 check` (`@atom63/cli`) runs this scan and the project's ESLint together, in one report.

The scanner has two more rules, off unless a caller passes `literals: true` to `scanCss` or
`scanSource`: `raw-length` (a literal spacing length, such as `padding: 0.5rem` or `p-[6px]`) and
`raw-mix-weight` (a literal `color-mix()` weight, such as `12%`). The design system's own
`check:craft` runs them against its baseline (ADR 0010); `atom63-craft-css` and `atom63 check` do not
turn them on yet.

The baseline has the `atom63-lint-baseline` shape, per rule and file. `--fix` rewrites only reads,
and only where a public token has the same value (`var(--a63-space-2)` → `var(--a63-spacing-item)`);
other findings name the closest public choice. A name the scanned files declare (`--app-gap: …`) is
the project's own. The rule data is exported as `@atom63/eslint-plugin/rule-data`.

## Rule data

`generated/rule-data.json` holds the token names, roles, tiers and deprecated values the rules read.
`pnpm --filter @atom63/eslint-plugin generate:data` rebuilds it from the token manifest and the
contracts; CI runs `check:data`.
