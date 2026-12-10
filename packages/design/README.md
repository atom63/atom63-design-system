# @atom63/design

The one code source of the Atom63 design point of view ([ADR 0010](../../docs/design-system/adr/0010-one-code-source-design-point-of-view.md)).
Design decisions are written here as JSON, each file checked against a JSON Schema, and every
renderer's files are generated from them. Nothing generated is edited by hand.

| Source                     | Schema                            | Generates                                                                                            |
| -------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `rules/agent-rules.json`   | `schema/agent-rules.schema.json`  | `packages/cli/src/rules.mjs`: `atom63 rules`, `atom63 agents` and the AGENTS.md block                |
| `rubric/craft-rubric.json` | `schema/craft-rubric.schema.json` | `scripts/design-system/lib/craft-rubric.generated.mjs`: the craft rubric docs page, review and judge |
| `components/button/recipe.json` | `schema/recipe.schema.json` | `packages/ui-react/src/components/button/button.css`, through `button.binding.json` |

## Derivation expressions

A token computed from other tokens keeps its formula in `$extensions["io.atom63.derive"]` as an
expression tree (`schema/expression.schema.json`), not as CSS text. `lib/expression.mjs` prints a
tree as CSS (`print`), reads CSS into a tree (`parse`, for migrating a formula) and lists the tokens
a tree reads (`references`). The token sources still live in `@atom63/styles`;
`pnpm check:generated` validates every tree there.

`lib/evaluate.mjs` computes a tree's value without CSS, through the colour engine in
`lib/color.mjs` (oklab inside, color-mix and relative colours as CSS Color 5 defines them).
`pnpm generate:design` evaluates every derived token for every look, theme × brand × mode, into
`generated/derivations.json`, with the source of each value. A renderer that does not run the
trees itself reads that table; the trees it lists as `unevaluable` need a viewport or a layered
type (gradient, shadow list). `derivations.browser.test.ts` in `@atom63/styles` fails when
Chromium computes a different value from the generated CSS for any look.

## Component recipes

A component's look (which slot takes which value for each variant, size, shape, tone and state)
is design data in `components/<name>/recipe.json` (`schema/recipe.schema.json`): ordered rules,
each a `when` (axis values and states, with `except` for a state that must not hold), the `slots`
it sets and the `properties` it sets on a part. Values are expression trees; `{button.bg}` reads
a slot and `{a63.surface.page}` a token. `pnpm check:generated` fails on an axis value or state
the component's contract does not list (`externalStates` names the few the contract leaves to the
caller, such as `expanded`).

A renderer draws a recipe through its binding. The web binding
(`packages/ui-react/src/components/<name>/<name>.binding.json`) gives the root class, each part's
selector, the attribute of each axis and the selectors of each state, and names the native
stylesheet (`<name>.native.css`): the structure that paints the slots (layout, pseudo-elements,
keyframes, forced-colors and reduced-motion blocks), with an `@recipe` line where the rules go.
`pnpm generate:design` prints `<name>.css` from the three. Button is the first component here
(ADR 0010, Phase 3); `pnpm compare:computed --component button` showed no computed-style
difference from the hand-written stylesheet across every axis and state.

More layers move here phase by phase (ADR 0010, Consequences); until a layer moves, its current
location stays its source.

## Commands

- `pnpm generate:design`: validate every source and write the generated files.
- `pnpm check:generated`: fail when a source breaks its schema or a committed file differs from
  what its source generates. CI runs it.
- `pnpm --filter @atom63/design test`: the schema and generator tests.
