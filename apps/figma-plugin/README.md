# @atom63/figma-plugin

A one-way sync of the Atom63 tokens to a Figma file's local variables and styles: code is the
source of truth, Figma follows. Tokens only: no Figma components, and nothing comes back from
Figma. The [review sheets](#review-sheets) draw component cells as plain frames for review. Private; not published.

This first slice is the script an agent runs through the Figma MCP's `use_figma`. There is no
plugin window yet.

```sh
pnpm --filter @atom63/figma-plugin build   # dist/chunk-NN-compare.js and dist/chunk-NN-sync.js
pnpm --filter @atom63/figma-plugin test    # also part of `pnpm test:scripts`
```

`use_figma` takes at most 50000 characters per call, so the build computes the spec in Node and
splits it into chunks: each script is the engine (about 10k characters minified) plus one chunk, primitives
first and styles last. Run the chunks in order: `chunk-NN-compare.js` to see what a sync would
change (it writes nothing), `chunk-NN-sync.js` to write it. Later chunks alias variables earlier
ones created, because the engine indexes every local variable of the file by CSS name, so
compare all chunks before syncing, or a compare of a later chunk lists aliases to variables
that don't exist yet as warnings. Each script returns counts, the changes that are not "same"
(at most 150, with `notListed` for the rest) and warnings; a sync then compares again and
returns what still differs as `after`, which should be empty. Nothing is deleted
(`prune: false`). A write Figma rejects (a name it won't take, a font it can't load) is a
warning; the rest of the chunk still syncs.

## How it works

| Layer | File | Job |
| --- | --- | --- |
| Adapter | `src/spec.mjs` (`buildSpec()`) | Reads the DTCG sources of `@atom63/styles` (bundled at build time, `src/sources.mjs`) and returns a `Spec`: collections, modes, variables, effect and text styles. No Figma API; runs in Node. |
| Evaluator | `src/css.mjs`, `src/dtcg.mjs` | Turns the sources into the CSS rules the build writes and computes a custom property on a root element in a given state (selectors, media, layers, `var()`, `calc()`, `color-mix()`, relative colors). |
| Engine | `src/sync.mjs` (`sync(spec, { dryRun, prune, styles }, figma)`) | Compares the spec with the file's local variables and styles by name and writes the difference. A dry run is the same function with every write skipped. |
| Surface | `scripts/mcp-entry.mjs`, `scripts/build.mjs` | Computes the spec, splits it into chunks under 50000 characters and bundles each with the engine (`esbuild`, `iife`, `es2017`), options baked in. |

A Figma variable path with `/` turned into `-` is the custom property without `--`
(`a63/text/primary` ↔ `--a63-text-primary`), and every variable carries `var(--…)` as its WEB
code syntax, so Dev Mode shows the real name.

## The collection map

Figma resolves modes per collection, so each axis that should switch on a frame is its own
collection, and a semantic alias follows both: `a63/focus-ring` (semantics, Dark) →
`a63/brand/400` (brand, green) → `color/brand/green/400` (primitives). The first mode is the default. The
state is what that mode is in CSS: the root element's attributes and the media queries that
hold.

| Collection | Modes | Fed by (DTCG source → set or context) | Variables | Published |
| --- | --- | --- | --- | --- |
| `primitives` | Value | `foundation/primitives.tokens.json` (colors, spacing, rounded, container, screen, duration, ease; not `z-layer`), `foundation/palette.tokens.json`, and the `surface-light-*` / `surface-dark-*` ramp from `surface.resolver.json` context `gray` | 625 | hidden, `scopes: []` |
| `brand` | blue, orange, green, pink, violet, rose | `brand-ramp.resolver.json` contexts `blue`…`rose` (`a63-brand-50`…`950`), `brand-action.resolver.json` set `base` + contexts (`a63-action-primary*`, `a63-brand-text`); state `[data-a63-brand=<name>]` | 15 | yes; the ramp has no scopes, the action colors do |
| `semantics` | Light, Dark | `semantics.resolver.json` set `base` + contexts `light` / `dark` (colors only); state `:root` / `[data-a63-mode=dark]` | 140 | yes, scopes by role |
| `density` | comfortable, compact | `space.tokens.json` (`a63-space-*`, `a63-spacing-*`) under `contracts/environment.resolver.json`'s density sets, which change `--a63-space-unit`; state `[data-a63-density=…]` | 16 | yes, `GAP` |
| `radius` | default, none, subtle, round | `foundation/radius.tokens.json` (`radius-*`, `corner-radius`, `radius-multiplier`), `radius.resolver.json` set `base` + contexts; state `[data-a63-radius=…]` | 15 | yes, `CORNER_RADIUS` |
| `typography` | xs, sm, md | `foundation/typography.resolver.json` (`typography-*` sizes and line heights; viewport contexts: xs is `:root`, sm `@media (min-width: 40rem)`, md `(min-width: 48rem)`), `type-roles.resolver.json` (`a63-type-<role>-*`), `foundation/fonts.tokens.json`, `font.resolver.json` set `base` | 95 | yes, `FONT_*`, `LINE_HEIGHT` |
| `motion` | Value | `foundation/motion.tokens.json`, `motion.resolver.json` set `01-root` (TIMING in seconds, EASING) | 23 | yes, no scopes (Figma rejects them on TIMING / EASING) |
| effect styles | — | `foundation/effects.resolver.json` `effect-shadow-*` (light; styles can't vary by mode) | 7 | |
| text styles | — | one per type role, `a63/type/<role>`, bound to its `font-size`, `line-height` and `a63-font-app` variables; the font style is the family's own name for the role's weight (`listAvailableFontsAsync`) | 14 | |

A token whose CSS reads another spec variable is an alias. A token computed in CSS
(`io.atom63.derive`: `calc()`, `color-mix()`, a relative color) is an alias when the computation
comes to its target's value at the defaults (`color-mix(…, surface-light-2 calc(100% - 0%), …)`
at tint 0%), and otherwise the computed value, with the formula in its description. A value
that depends on an axis this map leaves out is written as it is at the defaults: brand blue,
surface gray, surface tint 0%, no theme attribute (modern), font sans, type scale normal.

### Left out, and why

- **Axes**: theme (modern / aqua / retro / terminal decide which step a component uses: the
  component layer), surface mauve to sand and surface tint (`surface-*` is written for gray; the tint is
  0%), font (sans), OS, icon theme, input, design language, form factor, type scale,
  reduced motion (`motion.resolver.json`'s `prefers-reduced-motion` set).
- **Tokens Figma can't hold** (`buildSpecReport().skipped`, pinned by a test): the gradients
  (`a63-gradient-brand`, `-brand-subtle`, `-scrim`, `-brand-fade`), `a63-action-primary-text-shadow`
  (a shadow), `a63-avatar-radius` (a percentage), and the display letter spacings (`em`; the
  text styles carry them as a percentage instead).
- **Groups outside the map**: contracts (component tokens), `layer.tokens.json` and the
  `z-layer` primitives, `elevation.resolver.json` (aliases of theme shadows), the blur
  dimensions of `effects.resolver.json`, `type-scale.resolver.json`, the dark shadows.
- **Brand-dependent semantics**: `a63-choice-card-checked-*`, `a63-selected-accent-background`
  and `a63-chart-2`…`5` are computed from the primary color, which follows the brand. Figma can't
  express brand × mode in one variable, so they hold the blue value in both modes.
- **The viewport clamp**: `a63-type-display-hero-font-size` is
  `clamp(…, calc(1.5rem + 3.4vw), …)` in CSS; Figma holds its 72px `$value` (a `test.todo`).
- **Alias opacity**: a color mixed with `transparent` is written as the computed color, not as an
  alias at an opacity (Figma's composed colors could hold one; not built).

## Review sheets

The second projection: the golden cells of `packages/design` (`generated/<name>.cells.json`)
drawn as plain frames, one board per look, so a person can review the look of a component in
Figma and leave comments on a cell. The frames are not Figma components and nothing is read
back (ADR 0010): a comment becomes a change to `packages/design`, and the sheet is regenerated.

```sh
pnpm --filter @atom63/figma-plugin build:sheets [component…]   # dist/sheets/<component>-NN.js
pnpm --filter @atom63/figma-plugin feedback comments.json names.json --file <fileKey>
```

- `src/sheets.mjs` turns each cell into a box tree through a small drawer per component (36 so
  far: the controls, the overlays Dialog, Alert Dialog, Dropdown Menu and Toaster, the fields
  Input, Textarea and Search Field, and the collections Card, Item, Avatar, Calendar, Carousel
  and Toggle Group). Search Field has no recipe of its own: it composes Input and is drawn from
  `input.cells.json` (`COMPOSES`). A value the drawer needs that the cells do not hold (font
  family and weight, a layout size) is listed in `NOT_IN_CELLS` and printed on the sheet as a
  source gap; parts the cells mark unevaluable (shadows, backdrop blur) are listed as not drawn.
- Gloss, highlight and press come from the cells: `background-image` and `slot:gloss` gradients
  become Figma linear or radial gradient paints, the Button highlight is a panel under the label
  at the `button.css` `::after` geometry, and `transform` draws as an offset (`translateY`) or a
  rescale (`scale`).
- `scripts/build-sheets.mjs` packs the boards into scripts of at most 30000 characters (an
  agent reads each one before it sends it). The drawer (`scripts/sheets-entry.mjs`) is stored in
  the file once by `00-drawer.js` (shared plugin data `atom63`/`sheets-drawer`, keyed by its
  hash); each `<component>-NN.js` loads it and carries only data: the boards and their colour
  palette as JSON, deflated and in base64 (a fifth to a tenth of the JSON), one line per 120
  characters with a checksum, so a script that lost or repeated a run of characters on the way
  stops before it draws. Run a component's scripts in order; the first draws the header and
  clears the page's previous `a63-sheet/<component>/…` frames, later ones replace only their
  own boards.
- Names: a board is `a63-sheet/<component>/<theme>/<brand>/<mode>`, a tile
  `<component> · <cell id> · <look>`. The header carries the source commit (`-dirty` when
  `packages/design` has local changes).
- Looks: the 10 the cells tables hold (5 themes × light and dark, brand blue).
- `scripts/feedback.mjs` turns `get_comments` output into Markdown drafts of source-gap issues,
  one per unresolved thread, each with the cell's current values for that look. It needs the
  layer name under each comment: `feedback.mjs --snippet <nodeId…>` prints a `use_figma` script
  that walks up from each pinned node to its tile or board.

`test/sheets.test.mjs` builds every sheet, checks each script's size, runs them against a fake
Figma and checks that every cell is drawn once per look, and runs the feedback mapping.

## Tests

`test/spec.test.mjs` builds the spec and checks it against the CSS the package ships
(`packages/styles/src/index.css` and its imports, parsed by `test/generated-css.mjs`): every
variable is a custom property the CSS defines; `cssName(name) === css`; names are unique and
`[\w/-]`; a value per mode; aliases point at variables of the same type; text style bindings
resolve; only `brand` and `semantics` give colors scopes; only `primitives` is hidden; durations
are seconds. The main one resolves every variable in every mode the way Figma does (aliases
across collections; a collection without that mode in its first mode) and compares it with the
value the generated CSS gives that property on a root element in that mode's state, which the
test writes out itself (colors within 0.5/255, numbers within 1e-6). `test/sync.test.mjs` runs
the engine against an in-memory fake of the Figma API (`test/fake-figma.mjs`), and
`test/bundle.test.mjs` runs the built scripts against it: compare, sync, compare all same.

The color math was checked once against Chromium (Playwright, painting each brand and semantic
color of every mode): the 283 opaque colors are within 0.53/255 of what the browser paints.
Translucent ones differ by up to 6/255 there, from the canvas storing premultiplied 8-bit
values; their computed colors match.

## Limits

- Renames lose identity: matching is by name, so a renamed token is an "add" plus an "extra",
  and bound designs detach when the extra is pruned.
- One direction: an edit made in Figma shows as an "update" on the next compare and the next
  sync overwrites it.
- Local variables only; publishing the library is a manual step in Figma.
- Mode limits depend on the Figma plan. A failed `addMode` is a warning: the collection keeps
  the modes it has.
