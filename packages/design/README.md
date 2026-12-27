# @atom63/design

The one code source of the Atom63 design point of view ([ADR 0010](../../docs/design-system/adr/0010-one-code-source-design-point-of-view.md)).
Design decisions are written here as JSON, each file checked against a JSON Schema, and every
renderer's files are generated from them. Nothing generated is edited by hand.

The package is published to npm with its sources and generated data (`components/`, `tokens/`,
`contracts/`, `schema/`, `generated/`, the reference interpreters in `lib/`, the rules, rubric and
policies), so a renderer outside this repository (atom63-rust) reads a released version instead of
a checkout: `@atom63/design/generated/button.cells.json`, `@atom63/design/lib/evaluate.mjs`. The
generator in `scripts/` stays in the repository.

| Source                     | Schema                            | Generates                                                                                            |
| -------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `rules/agent-rules.json`   | `schema/agent-rules.schema.json`  | `packages/cli/src/rules.mjs`: `atom63 rules`, `atom63 agents` and the AGENTS.md block                |
| `rubric/craft-rubric.json` | `schema/craft-rubric.schema.json` | `scripts/design-system/lib/craft-rubric.generated.mjs`: the craft rubric docs page, review and judge |
| `policies/composition.json` | `schema/composition.schema.json` | `packages/eslint-plugin/src/core/policies.generated.mjs`: the composition policies and the budgets the lint rules read (`single-primary`) |
| `policies/containers.json` | `schema/containers.schema.json` | the container query of each container step a recipe rule names (`when.container`), for a component laid out by the width it is given (Timeline's date column); `scripts/policies.test.mjs` holds them to Tailwind's `--container-*` |
| `policies/platforms.json` | `schema/platforms.schema.json` | `packages/ui-foundation/src/platform/platforms.generated.ts`: how each value of the `os` axis behaves (dialog action order, how a shortcut is written), the keys of shared commands per system, and the shortcuts a browser keeps |
| `policies/viewports.json` | `schema/viewports.schema.json` | the media query of each viewport step a recipe rule names (`when.viewport`), read by `scripts/recipes.mjs`; `scripts/policies.test.mjs` holds the type scale's `@media` steps and Tailwind's `--breakpoint-*` to the same widths |
| `components/button/recipe.json` | `schema/recipe.schema.json` | `packages/ui-react/src/components/button/button.css`, through `button.binding.json` |
| `components/<name>/component.json` (all 98) | `schema/component.schema.json` | `packages/ui-foundation/src/components/<name>/<name>-contract.ts` and `generated/component-contracts.json` from its `contract` block, and the cross-renderer contracts with the rest projected from the spec (`pnpm --filter @atom63/ui-foundation generate:contracts`); `generated/transitions.json` from its transitions; `generated/component-usage.json` from its `usage` |
| `motion/component-motion.json` | `schema/component-motion.schema.json` | the springs and tweens components run in JavaScript (Motion), one module per package: `packages/ui-react/src/lib/component-motion.generated.ts`, and the same in `@atom63/mdx` and `@atom63/widgets`; a value a motion token holds is referenced as the token |
| `tokens/**` | the DTCG and resolver schemas the styles build checks | `@atom63/styles`' CSS and manifest, built from these files where they are (`scripts/token-sources.mjs` maps each to the path styles serves it at); `pnpm --filter @atom63/styles generate:tokens` copies into `packages/styles/src/` only the stylesheets and the exported JSON the package publishes |
| `tokens/themes/<id>/theme.json` | `schema/theme.schema.json` (its signature checked against `policies/theme-levers.json`, `schema/theme-levers.schema.json`) | the theme registry: `themes/index.css`, the `./themes/<id>` exports and value tables of `@atom63/styles`, `themeRegistry` in `@atom63/ui-foundation` and the Figma plugin's sources (a theme folder's resolver and native CSS are copied flat, `themes/<id>.resolver.json`) |
| `contracts/**` | `contracts/schema/component-intent.schema.json` | the shared lists' TypeScript in `packages/ui-foundation/src/components`, the schema every `contract` block is checked against, and the catalog order of the cross-renderer contracts |
| `components/<name>/recipe.json`, through `lib/recipe.mjs` | | `generated/<name>.cells.json`: the golden cells every renderer must draw; `generated/<name>.layers.json`: the expression tree, per look, of each layered token the cells leave unevaluated (shadow lists, stacked gradients, transforms, native-only values) and the values those trees read, so a native renderer evaluates them itself |

## Derivation expressions

A token computed from other tokens keeps its formula in `$extensions["io.atom63.derive"]` as an
expression tree (`schema/expression.schema.json`), not as CSS text. `lib/expression.mjs` prints a
tree as CSS (`print`), reads CSS into a tree (`parse`, for migrating a formula) and lists the tokens
a tree reads (`references`). The token sources live in `tokens/`;
`pnpm check:generated` validates every tree there.

`lib/evaluate.mjs` computes a tree's value without CSS, through the colour engine in
`lib/color.mjs` (oklab inside, color-mix and relative colours as CSS Color 5 defines them).
`pnpm generate:design` evaluates every derived token for every look, theme × brand × mode, into
`generated/derivations.json`, with the source of each value. A renderer that does not run the
trees itself reads that table; the trees it lists as `unevaluable` need a viewport or a type that
is not evaluated yet (filter lists, blend-mode lists). Gradients evaluate to their stops' colours
with their geometry kept as terms (`radial-gradient(76% 58% at 50% -2%, oklch(…) 0%, …)`), stacked
gradients to their layers front first, transforms (Atom63's `transform` token type) to their
operations (`translateY(1px)`), and shadows to their layers, each written
`[inset] x y blur spread colour` in px with a missing blur or spread as `0px`; an empty gradient,
transform or shadow is `none`. A font stack (`fontFamily`) evaluates to its names in order,
written as CSS writes them, so the cells say which face a control is set in (mono under the
terminal theme). `derivations.browser.test.ts` in `@atom63/styles` fails when
Chromium computes a different value from the generated CSS for any look.

## Component recipes

A component's look (which slot takes which value for each axis value and state) is design data in
`components/<name>/recipe.json` (`schema/recipe.schema.json`). It declares its `axes` (Button's are
variant, size, shape and tone; any list the contract keeps as `<axis>s`, with a `default<Axis>`,
can be one), then ordered rules, each a `when` (axis values and states, with `except` for a state that must not hold, and `viewport` for a page-shell component whose layout follows the screen: a step of `policies/viewports.json` the screen must reach, or `container` for one laid out by the width it is given: a step of `policies/containers.json` its nearest query container must reach), the `slots`
it sets and the `properties` it sets on a part. Values are expression trees; `{button.bg}` reads
a slot and `{a63.surface.page}` a token. `pnpm check:generated` fails on an axis value or state
the component's contract does not list, or on an axis the recipe does not declare (`externalStates` names the few the contract leaves to the
caller, such as `expanded`).

A renderer draws a recipe through its binding. The web binding
(`packages/ui-react/src/components/<name>/<name>.binding.json`, or `<name>.binding.json` beside
the stylesheet it writes in inform, widgets, desktop or mdx, as `packages/inform/src/surfaces/` holds
InformBanner's) gives the root class, each part's
selector, the attribute of each axis and the selectors of each state (on the root, or on a part
with `{ "part", "selectors" }`, as Slider's thumb takes its focus and drag), and names the native
stylesheet (`<name>.native.css`): the structure that paints the slots (layout, pseudo-elements,
keyframes, forced-colors and reduced-motion blocks), with an `@recipe` line where the rules go.
Where a third-party sheet outside the cascade layers renders the element (Sonner's toasts), an axis
can be a class with the value at its end (`{ "class": "a63-Toast--" }`), `important` lists the parts
whose properties print with `!important`, and `inline` sends one part's properties at rest, per value
of one axis, to a generated TypeScript module the component spreads on the element's style
(Toaster's `toaster-style.ts`).
The root may be a list of selectors, each keeping its own weight (Input's styled box and its group),
so a component's own class on one of them wins or loses as it did before the recipe.
`pnpm generate:design` prints `<name>.css` from the three for every binding it finds. Button was the first component here
(ADR 0010, Phase 3).

## Recipe semantics and golden cells

`lib/recipe.mjs` is a recipe's meaning without CSS, for a renderer that is not a browser. A rule
applies to a part of a cell (a value for each of the recipe's axes, and `states`) when every axis it names lists
the cell's value, the cell holds one of the states it names and none of its `except` states, and
its `viewports` (the steps its width reaches) include the one it names, and its `containers` (the
container steps its query container reaches) the container step it names. Where
two rules set the same slot or property, the one with more conditions wins (one per axis it names,
one for naming a state; a viewport or a container step counts none, as a media or container query
adds no weight); between equals,
the later one. A part other than the root inherits the
root's computed slots. The web prints each condition as one attribute or pseudo-class, and a
viewport as a `min-width` media query and a container step as a `min-width` container query, so its cascade orders the rules the same way.

`pnpm generate:design` runs that interpreter over every recipe and writes
`generated/<name>.cells.json`. The recipe's first axis is drawn in every own state, every value of
the other axes at rest, and a value the rules name together with primary values on those in every
state, and where a rule names a viewport step, every cell again at that width (`…@md`), reading the tokens as they are there (the type scale's larger steps), and where one names a container step, every base cell again in a query container that wide (`…@cq-md`): for Button, 90 cells (every variant in every state, every size and shape, and the muted
tone). Each cell is given in every theme, in light and dark. The base cell is
listed in full, a cell at rest as what differs from the base, and a cell in a state as what differs
from the same instance at rest (`cellIn()` expands one). `tokens` holds, in each look, the value
of every token the recipe reads directly, so a renderer without the token cascade can evaluate the
recipe's trees itself and check that it reaches the cells. `unevaluable` names what a native renderer
cannot compute yet: filters, blend modes and the values only hand-written CSS sets. Gloss,
highlight, shadows and the press transform are in the cells like any colour (Button's aqua glass and
gel shadow, its pressed `translateY(1px)`).
`src/recipe-cells/<name>.browser.test.ts` in `@atom63/styles` draws the cells the way the web
binding does and fails when Chromium computes anything else from `<name>.css`; `renderers.json`
names it for each component. A native renderer checks itself against the same file.

## Component specs

`components/<name>/component.json` (`schema/component.schema.json`) holds what the component is and
does, beside its look: its `usage` (a one-sentence summary, when to use it and what to use instead,
a line for each contract value that needs a reason to pick it, and the related components, which the
docs page, the `atom63` CLI and the agent index read through `generated/component-usage.json`), its anatomy (every part with a role), its states (with `precedence`, the
strongest first, and how each is drawn), its behaviour, the outcomes every renderer must prove, each
with the tests that do, and its motion: each animation with the states that start it, its duration,
easing, direction and what it does under reduced motion, the main one first; `"none"` where nothing
animates; or `"deferred"` where it animates but its motion has not moved here yet (only
ChatTypingIndicator still does). Where a library the component wraps draws its motion, the spec
names that library's sheet in `motionDrawnBy` (Toaster's is Sonner's `sonner/dist/styles.css`), and
the motion values are checked against it instead of the component's own stylesheet. A component whose cross-renderer
contract is kept per variant (Badge, Alert) lists those in `requiredVariants`. A component that is
another one composed (SearchField is an InputGroup) names it in `composes`: it has no recipe of its
own, its states drawn `"recipe"` must be states that recipe draws, and the conformance matrix holds it
to that component's golden cells. Phase 4 adds a spec
for each of the 35 cross-renderer components; a spec does not need a recipe, and the checks that
bind a spec to its recipe run once the recipe exists. `pnpm --filter @atom63/ui-foundation
generate:contracts` completes the contract's `crossRenderer` block from it.

`pnpm check:completeness` (`scripts/components.mjs`) fails where a spec and what it binds disagree:

- a contract state the spec leaves out, or a state with no place in the precedence;
- a state the spec says the recipe draws with no recipe rule for it, or the reverse;
- two recipe rules for states that can hold together, where the later one, which a cascade lets win,
  is the weaker state's;
- a part the recipe or the web binding draws with no role;
- an outcome with no behaviour, or a test that its file does not define;
- motion of `"none"` on a stylesheet that animates, `"deferred"` on one that does not, or a motion
  value the stylesheet does not draw (the recipe's output, or else the component's own stylesheet, or
the library sheet `motionDrawnBy` names);
- a transition that names a state or a part the spec does not have, or a state that is both a
  transition's `from` and its `blockedBy`;
- usage that names a related component with no spec, or gives a line for a size, state or variant
  the contract does not list.

### Transitions

A behaviour can say, as a state machine, what an input does: each entry of `transitions` names the
input (`{ "key": "Escape" }` or typed `{ "text": "a" }`, optionally on a part, or `{ "press": "<part>" }`, where `"outside"` is a
press outside the component), the states it starts `from` (the base state, the last in its precedence, when left out), the states that
block it (`blockedBy`: nothing happens), the state it goes `to`, what it `emits` (`action`,
`open-change`, `value-change`) and where focus goes (`origin`, `first-focusable`, `stays` or a part).
`pnpm generate:design` writes `generated/transitions.json`: every case those transitions give
(`lib/transitions.mjs` says what a case means), one per state an input applies in and one per state
that blocks it. Each renderer runs that file, so none re-reads the specs to work out what to check.
The web runs it twice, from one set of fixtures in `packages/ui-react/src/conformance/`: in jsdom
(`transitions.test.tsx`) and in a browser (`transitions.browser.test.tsx`): Chromium with `pnpm --filter
@atom63/ui-react test:browser`, Firefox and WebKit with `test:cross-browser`, which runs nightly. Components
whose transitions need layout, such as Carousel, which scrolls by measuring its slides, run only in a browser. Another renderer proves the same cases with a
runner of its own.

## Conformance matrix

`renderers.json` (`schema/renderers.schema.json`) lists the renderers of the source: the web
(`react`, the product renderer) and Rune (`rune`, a conformance renderer in atom63/atom63-rust that
reads only the source). For each, it says whether its proof is required and which check proves that
it reaches each recipe's golden cells. Outcome tests stay in each `component.json`.

`pnpm generate:design` writes `generated/conformance.json`: for every component, every renderer and
every outcome, whether that renderer proves it, and the status of its golden-cell check. A check in
this repository is `checked` when its file defines the test. A check in another repository is
recorded with the commit that passed and the SHA-256 of the cells file it read. It is `passed` while
that file is unchanged and `stale` once the cells change, until a new run is recorded.

`pnpm check:completeness` fails on a check this repository should hold and does not, and on any gap
on a required renderer: an outcome with no test for it, or cells that are not `checked` or `passed`.
Other renderers are reported with their gaps (Rune draws Button's cells but proves no outcome yet).

More layers move here phase by phase (ADR 0010, Consequences); until a layer moves, its current
location stays its source.

## Commands

- `pnpm generate:design`: validate every source and write the generated files.
- `pnpm check:generated`: fail when a source breaks its schema or a committed file differs from
  what its source generates. CI runs it.
- `pnpm check:completeness`: fail when a component spec leaves a state, part, outcome test or motion
  unaccounted for, or a required renderer leaves an outcome or golden cells unproved. CI runs it.
- `pnpm --filter @atom63/design test`: the schema and generator tests.
