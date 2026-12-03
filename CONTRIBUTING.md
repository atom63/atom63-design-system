# Contributing to Atom63 Design System

Thanks for helping improve Atom63. This guide covers how to report problems, set up the
repository, and get a change merged. Atom63 is a public beta; the
[support and governance policy](./docs/design-system/support-governance.md) describes what beta
support covers and who approves releases and support changes.

## Reporting problems

- **Bugs, accessibility problems, documentation fixes, and component proposals:** open a
  [GitHub issue](https://github.com/atom63/atom63-design-system/issues/new/choose) and pick the
  matching form. Include the smallest reproduction you can, the Atom63 package and version, and
  your runtime and browser versions.
- **Security vulnerabilities:** do not open a public issue. Follow [SECURITY.md](./SECURITY.md).

## Repository layout

| Path                     | Contents                                                              |
| ------------------------ | --------------------------------------------------------------------- |
| `packages/styles`        | `@atom63/styles`: CSS tokens, themes, contracts, and generated output |
| `packages/ui-foundation` | `@atom63/ui-foundation`: platform-neutral TypeScript contracts        |
| `packages/ui-react`      | `@atom63/ui-react`: React components                                  |
| `packages/ui-ios`        | `Atom63UI`: SwiftUI components, shipped through the root `Package.swift` |
| `apps/docs`              | The documentation site at [system.atom63.io](https://system.atom63.io) |
| `apps/storybook`         | Storybook for `@atom63/ui-react`, with render and visual regression tests |
| `apps/figma-plugin`      | The Figma plugin that syncs tokens into Figma variables               |
| `examples/`              | Consumer examples for Vite, a product shell, and iOS                  |
| `scripts/design-system`  | Audits and guardrails run in CI                                       |

## Setup

You need Node.js 24 (see `.nvmrc`; 22 works too) and the pnpm version pinned in `package.json` (enable it with Corepack).
Swift work also needs a current Xcode.

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm --filter @atom63/ui-foundation build
pnpm --filter @atom63/ui-react build
```

Common development commands:

```bash
pnpm dev:docs                                  # documentation site
pnpm --filter @atom63/storybook dev            # Storybook at http://localhost:6006
pnpm --filter @atom63/ui-react dev             # rebuild ui-react on change
pnpm --filter atom63-vite-basic-example dev    # run the Vite example against local packages
pnpm --filter @atom63/ui-react test            # component tests
pnpm --filter @atom63/storybook test           # render every story in Chromium
swift test                                     # SwiftUI package tests
```

## Stories and visual tests

Write a story next to each component (`*.stories.tsx`) and add a `Themes` story that wraps it in
the shared `ThemeMatrix` probe. Every story runs as a render test that also checks accessibility with axe, and CI compares every story
against a baseline screenshot. When a change alters how something looks on purpose, update the
baselines as described in the [Storybook README](./apps/storybook/README.md). On iOS, CI compares
every demo catalog showcase with a baseline screenshot on a pinned simulator; record baselines
with the **iOS snapshots** workflow, as described in the [iOS demo README](./examples/ios-demo/README.md#ios-screenshot-tests).

## Tokens and generated files

Tokens are defined in [DTCG](https://www.designtokens.org/tr/2025.10/format/) files in
`packages/styles/src/`. Edit those; the `.css` file next to each one is generated.

- `tokens/foundation/*.tokens.json` and `*.resolver.json`: primitives, palette, fonts, motion,
  radius and effects
- `tokens/space.tokens.json`, `tokens/motion.resolver.json`: the space and motion intents
- `tokens/{radius,font,type-scale}.resolver.json`: personalization axes (one modifier each)
- `tokens/foundation/typography.resolver.json`: the responsive type scale (a Viewport modifier)
- `tokens/*.resolver.json`: semantic roles per mode, the brand ramp and brand actions, and the
  surface palette (DTCG resolvers, one context per mode, brand or surface)
- `contracts/*.tokens.json` and `*.resolver.json`: component contracts
- `themes/*.resolver.json`: the four themes, light and dark

A value that DTCG cannot type (a CSS keyword, a gradient, a `calc()`) lives in a `*.native.css`
file next to its source and is listed with a reason in `tokens/native-values.json`.

### From Figma to code

Designers can change tokens in Figma and bring them back to code. That covers foundation colors
and numbers, and semantic tokens in the Mode, Brand and Surface collections, per mode. For example,
a designer can point `text/accent` in dark mode at `brand/300`. In the Atom63 Figma plugin, open
**Sync** and use **Export to code**. It finds the Atom63 variables whose value differs from the code,
mode by mode, and downloads `atom63-token-patch.json`. Then, in the repository:

```bash
pnpm --filter @atom63/styles tokens:apply path/to/atom63-token-patch.json
```

This writes each change into the DTCG sources and regenerates the CSS and models:
- A change in a multi-mode collection goes into the resolver context of that mode.
- A literal keeps the token's color space and units.
- A re-pointed variable becomes a DTCG alias.

If any change cannot be applied, nothing is written and the command lists the reasons. These cases
cannot be applied:
- a token that is not in a DTCG source yet
- an alias in code set to a raw value in Figma
- a value computed in CSS; change its inputs instead
- a token shared by every brand, changed for one brand only; that exception is added in code

Review the diff, add a changeset, and open a pull request; CI runs the visual regression on the
result.

Several files are generated from the tokens and checked byte for byte in CI; regenerate them
instead of editing them by hand:

```bash
pnpm --filter @atom63/styles generate:tokens      # CSS from DTCG, token manifest, Figma sync model, z-layers
pnpm --filter @atom63/ui-react generate:utilities # precompiled utilities.css
```

The public types of `@atom63/ui-foundation` and every `@atom63/ui-react` entry point are recorded in
`packages/*/api/*.api.md` by [API Extractor](https://api-extractor.com/). After a change to an
exported type, build the packages and run `pnpm api:report`, then commit the updated report so
reviewers see the API change in the diff.

Audit files in `docs/design-system/audits/` are regenerated by the matching `check:*` script with
`--write`, for example `pnpm check:ui-react-exports --write`.

`pnpm check:craft` checks the source of `@atom63/ui-react`, `@atom63/mdx`, `@atom63/brand`, `@atom63/inform`, `@atom63/agent`, `@atom63/widgets`, `@atom63/templates` and the Figma plugin for six craft rules:

- `raw-color`: colors come from tokens, not literal values (hex, color functions or CSS named
  colors such as `white`) or Tailwind palette utilities.
- `physical-properties`: spacing, text alignment, side borders and corner radii use logical
  directions (`ms-2`, `padding-inline-start`, `text-start`), so layouts mirror in right-to-left
  scripts.
- `focus-visible`: focus rings follow `:focus-visible`, so a pointer press does not draw one.
- `focus-ring-outline`: focus rings are outlines. A `box-shadow` may not read a focus-ring token
  (a custom property whose name contains `focus-ring`, or `--ring` and `--sidebar-ring`), and
  Tailwind `ring-*` utilities may not follow a focus variant. A ring drawn as a box-shadow
  disappears when a recipe sets the element's shadow, and in forced-colors mode. Elevation,
  inset-border and separator shadows read no ring token and pass.
- `mode-branch`: component code never branches on light or dark mode. A CSS selector may not test
  `.dark`, `.light` or `[data-a63-mode]`, and Tailwind `dark:` variants are not used; tokens and
  `UIProvider` resolve the mode.
- `unknown-token`: every `--a63-*` variable read without a fallback exists. A `var(--a63-…)` or
  Tailwind `(--a63-…)` read fails when the name is neither in the token manifest nor declared in
  the styles source or the scanned files (a declaration, a style-object key, or a whole string
  such as `'--a63-grid-line-color'` that a script sets). A misspelled or invented name resolves to
  nothing, so the property silently drops. A read with a fallback, `var(--a63-hook, …)`, passes.

Focus rings follow one convention: `outline: var(--a63-control-focus-ring-width) solid
var(--a63-control-focus-ring-color, var(--a63-focus-ring))`, or the component's own ring variable.
The ring sits outside the element unless a parent clips it (a scrolling list or a panel with
`overflow: hidden`); then it moves inside with
`outline-offset: calc(-1 * var(--a63-control-focus-ring-width))`. On a loud fill an inset ring
takes the label colour. An invalid field keeps its danger ring through its ring variable or
`outline-color`. Rings appear at once: no recipe transitions `outline`.

Existing violations are listed in `docs/design-system/audits/craft-baseline.json`. A new violation
fails the check. So does a fix that leaves its entry in the baseline: run
`pnpm check:craft --write` so the baseline shrinks with the fix.

Some physical directions are intended. CSS rules scoped to `[data-side='left']` or
`[data-side='right']` pass on their own. For anything else, add a `craft-allow: <rule>` comment
that gives the reason, either on the same line or on its own line directly above:

```css
/* craft-allow: physical-properties — the corner that becomes the arrow tip after the rotation */
border-top-left-radius: var(--radius-xs);
```

`pnpm --filter @atom63/storybook test:craft` checks three more craft rules on every rendered
story in Chromium: disabled controls do not react to hover (`disabled-hover`), pointer targets are
at least 24 × 24 px (`target-size`), and keyboard focus is visible while a pointer press draws no
ring (`focus-visible`). Its baseline is `docs/design-system/audits/runtime-craft-baseline.json`,
and it works like the one above: new violations and stale entries both fail. Rewrite it with
`CRAFT_WRITE_BASELINE=1 pnpm --filter @atom63/storybook test:craft`. A story can opt out of one
rule with `parameters: { craft: { disable: ['<rule>'] } }` and a comment that gives the reason.
[`apps/storybook/README.md`](./apps/storybook/README.md#tests) describes each rule and its
exceptions.

## Adding a component

Start a new component with the scaffold instead of copying an existing one:

```bash
pnpm ds:new stat-meter --archetype marker --category feedback-and-utilities \
  --summary "StatMeter shows one measured value against its range." \
  --usage "Pair it with a visible label and keep the range meaningful." \
  --related progress,badge
```

It creates the contract in `@atom63/ui-foundation` (as JSON, with `"maturity": "preview"`, so
the docs catalog marks the component Preview until you change it to `stable`), then the
component, recipe, stories, test and a changeset in `@atom63/ui-react`. It adds the component to every registry the checks read: the
package exports, `recipes.css`, the visual archetype and the docs catalog. It then rebuilds the
packages and rewrites the API reports and audit files. The result passes CI as it stands, apart
from the visual baselines: run the visual workflow with **update** on the branch to record them.
Run with `--dry-run` to see what would change.

Add `--ios` for a component with a SwiftUI counterpart. The scaffold then also adds the
cross-renderer contract and conformance evidence on both sides, then regenerates the TypeScript
and Swift contracts. It writes `Atom<Name>.swift` and adds an iOS demo catalog entry with a
showcase; record its screenshot baselines with the **iOS snapshots** workflow. The demo section
defaults from `--category`; `--ios-section` and `--ios-symbol` override
the section and the SF Symbol. The scaffolded contract carries placeholder outcomes marked
`TODO(ds:new)`: replace them with the real shared intent, and keep both conformance entries in
step.

### Component API conventions

- **Icons are replaceable.** Built-in icons come from `lucide-react` (or a small inline SVG),
  and every one of them can be swapped by the caller. A part that draws one icon takes `icon`
  (`SelectTrigger`, `PaginationPrevious`, `CarouselNext`, a menu `SubTrigger`, `CopyButton`); a
  check that marks an item as on is `indicatorIcon` (`SelectItem`, menu `CheckboxItem` and
  `RadioItem`); a part that draws several names each `<role>Icon` (`scrollUpIcon`,
  `incrementIcon`, `sendIcon`). Each prop documents its default. Never hard-wire an ATOM63
  brand icon.
- **Built-in words come from `useUILabels()`.** A name or hidden text a component adds on its own
  (a close button, "Next slide", "Loading") is a key of `UILabels` in
  `packages/ui-react/src/labels.tsx`, with its English default there. Read it with
  `useUILabels()`, and keep a per-instance prop (`label`, `aria-label`, `children`) that wins
  over it. Never write an English string into a component's markup.
- **`render`, not `asChild`.** A part that renders as another element takes `render`. `asChild`
  remains only on Drawer and Sidebar parts, deprecated.
- **Icon-only controls need a name.** Button warns in the console when an `icon-*` size renders
  without an `aria-label`, an `aria-labelledby` or text inside it.

## Adding an accessibility pattern contract

Components that implement a [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/) pattern
declare it in their contract, and Storybook checks the claim with real keyboard input. Each
pattern is plain data in `packages/ui-foundation/src/a11y/<pattern>.ts` (types in `types.ts`):
its parts and their roles, the accessibility tree, the required states and ID references, and the
keyboard map (each key, the state and focus before it, and the state and focus after it).

1. **Write the pattern** from its APG page: read the "Keyboard Interaction" and "WAI-ARIA Roles,
   States, and Properties" sections in full, and set `source` to the page. Mark rows the APG calls
   optional with `requirement: 'optional'`. Where the APG leaves a choice to the implementation
   (tab activation, menu wrapping), add it to `options` and tag the rows that depend on it with
   `when`. Register the pattern in `src/a11y/index.ts`.
2. **Bind the component** with `accessibility: { pattern, options }` in the `contract` of its
   `packages/ui-foundation/contracts/components/<name>.json`, then run
   `pnpm --filter @atom63/ui-foundation generate:contracts`. The docs Contract section shows the
   binding.
3. **Name the stories** that exercise it in `bindings` in `apps/storybook/a11y/patterns.test.ts`,
   with the accessible names that pick a part when a story has several candidates (the trigger).
4. **Run** `pnpm --filter @atom63/storybook test:a11y`. It generates one test per tree root,
   structure check and keyboard row. The first run writes the story's ARIA snapshot to
   `apps/storybook/a11y/__snapshots__/`; review and commit it.

When a component fails a check, first make sure the pattern reads the APG correctly. A real bug
is fixed in the component, or, when the fix is not small, listed in the binding's `knownGaps` with
the check id and a reason. A known gap runs as an expected failure, so the test fails once the
component is fixed and the gap must be removed.

## Before opening a pull request

Run the checks that cover your change. CI runs all of them:

```bash
pnpm format:check
pnpm --filter @atom63/ui-react lint
pnpm --filter @atom63/ui-react typecheck
pnpm --filter @atom63/ui-react test
pnpm --filter @atom63/styles check:tokens
pnpm check:ui-react-exports
pnpm check:craft
pnpm --filter @atom63/storybook test:craft   # after changing a recipe or a story
pnpm check:package-surface
pnpm check:ds-pack-smoke
pnpm check:api-report            # after building the packages
pnpm check:package-correctness   # publint and arethetypeswrong on the packed packages
```

## Changesets

A change that affects a published package needs a changeset. The published packages are listed in
`scripts/design-system/published-packages.mjs`: `@atom63/styles`, `@atom63/ui-foundation`,
`@atom63/ui-react`, `@atom63/mdx`, `@atom63/inform`, `@atom63/agent`, `@atom63/widgets`,
`@atom63/cli`, `@atom63/create` and `@atom63/eslint-plugin`.

```bash
pnpm changeset
```

Pick the affected packages and the bump type, then describe the change for consumers: what
changed and what they need to do. The repository is in beta prerelease mode, so versions are
published to the npm `beta` tag. Releases are automated: merging to `main` opens a "Version
Packages" pull request, and merging that pull request publishes. Contributors do not publish.

CI fails a pull request that changes files in a published package without a changeset. If
the change ships nothing to consumers (tests, stories, tooling, dev dependencies), add an
empty one with `pnpm changeset --empty`.

## Pull requests

- Keep each pull request focused on one change, and describe how you verified it.
- Update documentation and tests alongside behavior changes. A change to a component contract,
  a component's source, a token source or a pattern package should also change a page in
  `apps/docs` (the site at [system.atom63.io](https://system.atom63.io)) or a story. CI warns
  when it does not; write `Docs: n/a` on its own line in the pull request description when
  nothing a reader sees changed.
- A pull request can propose a new component or API, but it does not by itself change a support
  tier or authorize a release; see the
  [governance policy](./docs/design-system/support-governance.md).

By contributing, you agree that your contributions are licensed under the [MIT License](./LICENSE),
and that you will follow the [Code of Conduct](./CODE_OF_CONDUCT.md).
