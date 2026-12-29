# @atom63/figma-plugin

A one-way sync of the Atom63 tokens to a Figma file's local variables and styles: code is the
source of truth, Figma follows. Tokens only: no Figma components, and nothing comes back from
Figma. The [review sheets](#review-sheets) draw component cells as plain frames for review. Private; not published.

This first slice is the script an agent runs through the Figma MCP's `use_figma`. There is no
plugin window yet.

```sh
pnpm --filter @atom63/figma-plugin build   # dist/00-engine.js, dist/chunk-NN-compare.js and dist/chunk-NN-sync.js
pnpm --filter @atom63/figma-plugin test    # also part of `pnpm test:scripts`
```

`use_figma` takes at most 50000 characters per call, so the build computes the spec in Node and
splits it into chunks, primitives first and styles last. `00-engine.js` stores the engine in the
file once (shared plugin data `atom63`/`tokens-engine`, keyed by its hash); each chunk script
loads it and carries only its data, deflated, in base64, one line per 120 characters with a
checksum, so a script damaged on the way stops before it writes. Run `00-engine.js` once per
engine change, then the chunks in order: `chunk-NN-compare.js` to see what a sync would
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
| Adapter | `src/spec.mjs` (`buildSpec()`) | Evaluates every derived token (`io.atom63.derive`) through `packages/design` (`scripts/derivation-values.mjs`, the same evaluator that writes `generated/derivations.json`), not through CSS, in every look. Reads the DTCG sources of `@atom63/styles` (bundled at build time, `src/sources.mjs`) and returns a `Spec`: collections, modes, variables, effect and text styles. No Figma API; runs in Node. |
| Evaluator | `src/css.mjs`, `src/dtcg.mjs` | Turns the sources into the CSS rules the build writes and computes a custom property on a root element in a given state (selectors, media, layers, `var()`, `calc()`, `color-mix()`, relative colors). |
| Engine | `src/sync.mjs` (`sync(spec, { dryRun, prune, styles }, figma)`) | Compares the spec with the file's local variables and styles by name and writes the difference. A dry run is the same function with every write skipped. |
| Surface | `scripts/mcp-entry.mjs`, `scripts/build.mjs` | Computes the spec, splits it into chunks under 50000 characters, bundles the engine once (`esbuild`, `iife`, `es2017`) and packs each chunk's data for it, options baked in. |

A Figma variable path with `/` turned into `-` is the custom property without `--`
(`a63/text/primary` ↔ `--a63-text-primary`), and every variable carries `var(--…)` as its WEB
code syntax, so Dev Mode shows the real name.

## The collection map

Figma resolves modes per collection, so each axis that should switch on a frame is its own
collection, and a semantic alias follows both: `a63/focus-ring` (semantics, Dark) →
`a63/brand/400` (brand, green) → `color/brand/green/400` (primitives). The first mode is the default. The
state is what that mode is in CSS: the root element's attributes and the media queries that
hold. A frame picks its look with three collections: `theme` (5 modes), `brand` (6) and
`semantics` (Light, Dark), 60 looks without a collection of 60 modes.

A token whose value depends on the theme or the brand as well as its own collection's mode can't
be one alias, because one collection's mode can only pick another variable. Such a token is lifted
through hidden **look steps** (`look/<name>/<mode>[/<theme>]`, scopes `[]`, not for picking): its
value in each of its own modes aliases a step in `theme`, whose value per theme is the token's
value there or, where it also depends on the brand, a step in `brand` with a value per brand.
`a63/text/primary` (semantics, Light) → `look/a63/text/primary/Light` (theme, terminal) →
`look/a63/text/primary/Light/terminal` (brand, orange) → the value. A step that would alias back
into the collection it came from holds that variable's value for the mode instead.

| Collection | Modes | Fed by (DTCG source → set or context) | Variables | Published |
| --- | --- | --- | --- | --- |
| `primitives` | Value | `foundation/primitives.tokens.json` (colors, spacing, rounded, container, screen, duration, ease; not `z-layer`), `foundation/palette.tokens.json`, and the `surface-light-*` / `surface-dark-*` ramp from `surface.resolver.json` context `gray` | 625 | hidden, `scopes: []` |
| `brand` | blue, orange, green, pink, violet, rose | `brand-ramp.resolver.json` contexts `blue`…`rose` (`a63-brand-50`…`950`), `brand-action.resolver.json` set `base` + contexts (`a63-brand-fill*`, `a63-brand-text`); state `[data-a63-brand=<name>]` | 14 | yes; the ramp has no scopes, the action colors do |
| `theme` | default, aqua, macos, modern, retro, terminal, windows | no tokens of its own: the look steps of variables that depend on the theme; state `[data-a63-theme=…]` (none for default) | 24 steps | yes |
| `semantics` | Light, Dark | `semantics.resolver.json` set `base` + contexts `light` / `dark` (colors only), and `brand-action.resolver.json`'s `a63-action-primary`, `-hover` and `-foreground`, which a theme may set per mode; state `:root` / `[data-a63-mode=dark]` | 140 | yes, scopes by role |
| `density` | comfortable, compact | `space.tokens.json` (`a63-space-*`, `a63-spacing-*`) under `contracts/environment.resolver.json`'s density sets, which change `--a63-space-unit`; state `[data-a63-density=…]` | 16 | yes, `GAP` |
| `radius` | theme, none, subtle, default, round | `foundation/radius.tokens.json` (`radius-*`, `corner-radius`, `radius-multiplier`), `radius.resolver.json` set `base` + contexts; state `[data-a63-radius=…]` | 15 | yes, `CORNER_RADIUS` |
| `typography` | xs, sm, md | `foundation/typography.resolver.json` (`typography-*` sizes and line heights; viewport contexts: xs is `:root`, sm `@media (min-width: 40rem)`, md `(min-width: 48rem)`), `type-roles.resolver.json` (`a63-type-<role>-*`), `foundation/fonts.tokens.json`, `font.resolver.json` set `base` | 95 | yes, `FONT_*`, `LINE_HEIGHT` |
| `motion` | Value | `foundation/motion.tokens.json`, `motion.resolver.json` set `01-root` (TIMING in seconds, EASING) | 23 | yes, no scopes (Figma rejects them on TIMING / EASING) |
| effect styles | — | `foundation/effects.resolver.json` `effect-shadow-*` (light; styles can't vary by mode) | 7 | |
| text styles | — | one per type role, `a63/type/<role>`, bound to its `font-size`, `line-height` and `a63-font-app` variables; the font style is the family's own name for the role's weight (`listAvailableFontsAsync`) | 14 | |

A token whose CSS reads another spec variable is an alias. A derived token (`io.atom63.derive`:
`calc()`, `color-mix()`, a relative color) is evaluated by `packages/design` in every look; it
is an alias where the result is its target's value, and otherwise the computed value per look,
with the formula in its description (a `calc()` or `rem` is written as the number it comes to).
A value that depends on an axis this map leaves out is written as it is at the defaults: surface
gray, surface tint 0%, font sans, type scale normal. A non-default theme a derivation can't
evaluate (a viewport unit) takes the default look's value.

### Left out, and why

- **Axes**: surface mauve to sand and surface tint (`surface-*` is written for gray; the tint is
  0%), font (sans), OS, icon theme, input, design language, form factor, type scale,
  reduced motion (`motion.resolver.json`'s `prefers-reduced-motion` set). The theme is in the
  map (the `theme` collection), but only for the public tokens: which component step a theme
  picks is the component layer's.
- **Tokens Figma can't hold** (`buildSpecReport().skipped`, pinned by a test): the gradients
  (`a63-gradient-brand`, `-brand-subtle`, `-scrim`, `-brand-fade`), `a63-action-primary-text-shadow`
  (a shadow), `a63-avatar-radius` (a percentage), and the display letter spacings (`em`; the
  text styles carry them as a percentage instead).
- **Groups outside the map**: contracts (component tokens), `layer.tokens.json` and the
  `z-layer` primitives, `elevation.resolver.json` (aliases of theme shadows), the blur
  dimensions of `effects.resolver.json`, `type-scale.resolver.json`, the dark shadows.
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

- `src/sheets.mjs` turns each cell into a box tree through a drawer per component: every
  component with a cells table has a sheet (152 with Search Field; a new table is picked up by
  itself). 36 have a layout of their own (the controls,
  the overlays Dialog, Alert Dialog, Dropdown Menu and Toaster, the fields Input, Textarea and
  Search Field, and the collections Card, Item, Avatar, Calendar, Carousel and Toggle Group); the
  others are drawn part by part by the generic `parts` drawer, each part a labelled box
  with its fill, edge, corner, height, padding and type from the cells. Search Field has no recipe of its own: it composes Input and is drawn from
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
- Looks: the 12 the cells tables hold (6 themes × light and dark, brand blue).
- Variables: each board sets its look's modes on the `theme`, `brand` and `semantics`
  collections, and a fill, stroke, radius, padding, gap or border width is bound to a token's
  variable where the recipe reads that token bare for it (`src/bindings.mjs`: a `{ var }` or a
  token `{ ref }` without a fallback, directly or through the component's own slots). Switch a
  board's modes in Figma to see it in another look. The drawer binds a variable only where it
  resolves to the cell's value in the board's look and counts the rest as `mismatched`. A
  value the recipe computes (a mix, a `calc()`, a fallback, a gradient, a shadow) stays a
  literal, and its layer name ends in ` — literal: <what> ← <cell fields>`. Run
  the token sync first: without the variables every value is drawn literal.
- Spec sheets (`src/spec-sheets.mjs`): every component's spec (`component.json`, every one) drawn
  as tables on its page: intent, anatomy, states in precedence order, behaviour with its
  transitions, outcomes with their test counts, motion and contract. The spec board sits left of
  the cells boards and is replaced on its own, so a component with no cells table still
  has a page to review. `build-sheets.mjs` writes them as `spec-NN.js`, eight components a script,
  loading the same stored drawer. A row is named `<component> · spec/<section>/<key>`, the JSON
  pointer of the spec entry it draws.
- `scripts/feedback.mjs` turns `get_comments` output into Markdown drafts of source-gap issues,
  one per unresolved thread, each with the cell's current values for that look, or for a spec
  row the spec entry it draws. It needs the
  layer name under each comment: `feedback.mjs --snippet <nodeId…>` prints a `use_figma` script
  that walks up from each pinned node to its tile or board.

`test/sheets.test.mjs` builds every sheet, checks each script's size, syncs the tokens into a
fake Figma and draws every sheet there, checks that every cell is drawn once per look and that no
bound variable disagrees with the cell, draws every spec sheet and checks a row per spec entry,
and runs the feedback mapping for tiles, boards and spec rows.

- Render sheets (`src/renders.mjs`): what the browser draws, from the Storybook visual baselines,
  cropped to the ink and laid out one board per component, left of everything else. A cell shows a
  part's values; only a render shows the component. They are pictures, to look at.

### Handoff: changes a person draws

The `Handoff` page is the person's. They copy a tile or a board there, change it, and say so; its
guide tells them how. No script writes to that page except for the guide, and copies keep their layer
names, so each changed tile still says its cell and look. The change then goes into
`packages/design` like a comment does; the drawing itself is never imported (ADR 0010).

A board edited in place is noticed too. Every drawn board stores a hash per tile and spec row
(shared plugin data `atom63`/`marks`); `edits.js` lists what differs, and a redraw moves an edited
board to `Handoff` (as `edited <name>`) instead of removing it.

### Refresh the review file

After a change to `packages/design` lands on `main`, refresh the file: it should always show `main`.

```sh
pnpm --filter @atom63/figma-plugin build:review   # dist/review: scripts.png, renders-N.png, install.js
```

`scripts.png` and the `renders-N.png` files are carriers: pictures whose pixels are the built scripts
and the Storybook baselines (`scripts/carrier.mjs`), so nothing is copied out by hand. A script in one
runs through the runner that `install.js` stores in the file:

```js
await (await figma.getNodeByIdAsync('<upload page>')).loadAsync()
return await new Function('figma', 'hash', 'names', figma.root.getSharedPluginData('atom63', 'runner'))(
  figma, '<image hash>', ['edits.js'])
```

1. `save_file_version`, then upload the carriers to a temporary page with `upload_assets` (its hosts
   need `www.figma.com` and `mcp.figma.com` in the environment's network settings). The image hash
   is the file's SHA-1. Run `install.js` once with `use_figma`.
2. Run `00-drawer.js` (it draws nothing), then `edits.js` until its `next` is empty: a call reads for
   30 seconds and the next one goes on from there. Act on what the person changed, or leave it on
   `Handoff`.
3. Run `tokens/00-engine.js`, then `tokens/chunk-NN-sync.js`, the sheets and
   the specs.
4. Run `render.js` with the hash of each `renders-N.png`, then `index.js` from `scripts.png`, which
   redraws the index and the guide and orders the pages.
5. Remove the temporary page and take screenshots of a few pages.

Two limits of `use_figma`: a call is cut off after 60 seconds (the work goes on, but its result is
lost, and work that runs on for minutes is rolled back), and calls to one file mostly wait for each
other. A sheet takes 1 to 60 seconds, so keep the list of names left
in shared plugin data, drop a name as soon as it is drawn, and start no new one after 30 seconds. An
image is only found once the page that holds it is loaded.

## Tests

`test/spec.test.mjs` builds the spec and checks it against the CSS the package ships
(`packages/styles/src/index.css` and its imports, parsed by `test/generated-css.mjs`): every
variable is a custom property the CSS defines; `cssName(name) === css`; names are unique and
`[\w/-]`; a value per mode; aliases point at variables of the same type; text style bindings
resolve; only `brand` and `semantics` give colors scopes; only `primitives` is hidden; durations
are seconds. The main one resolves every variable in every mode the way Figma does (aliases
across collections; a collection without that mode in its first mode) and compares it with the
value the generated CSS gives that property on a root element in that mode's state, which the
test writes out itself (colors within 0.5/255, numbers within 1e-6), for every theme and brand
through the look steps. Every derived token also resolves to its value in
`packages/design/generated/derivations.json` in all 60 looks. `test/sync.test.mjs` runs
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
