# Theme Authoring

> **Current.** Themes are value overrides under `[data-a63-theme]`. Each theme is a folder,
> `packages/design/tokens/themes/<id>/`, built into `@atom63/styles`: `theme.json` (its name, a
> one-sentence summary, whether it is the default, whether it splits light and dark paint, and its
> signature: how it turns each lever it touches and which levers make it recognisable),
> `theme.resolver.json` (a DTCG resolver, one context per mode) and, for values DTCG cannot type,
> `theme.native.css`. `<id>.css` is generated from the resolver. Components consume
> `--a63-*` contracts from `packages/design/tokens/contracts/` via recipes in
> `@atom63/ui-react`. Older `--theme-*` / `[data-ui-theme]` docs and skins are
> archived — see `archive/styles-skins/` and the migration banner on
> [component-theme-contract.md](./component-theme-contract.md).

## Themes (product skins)

The shipped themes and their signatures are on the docs site's Themes page, generated from each
folder's `theme.json`; this list only maps ids to folders: `modern` (the default), `aqua`, `macos`,
`retro`, `terminal` and `windows`, each in `themes/<id>/`.

### A theme's signature

A theme is a set of levers turned. `packages/design/policies/theme-levers.json` names them: paint,
edges, depth, material, corners, type, size and focus, each with the token-name patterns that belong to
it. Every token a theme sets (its resolver's and its native CSS's) falls under the first lever that
matches it, and `theme.json` says how the theme turns each of those levers (`levers`, the most
telling first) and which one or two make it recognisable (`defining`). `pnpm generate:design`
fails on a token no lever names, a lever its tokens turn that `levers` leaves out, one `levers`
describes that none of its tokens turn, and a defining lever that is not one of its levers. A theme
that needs a new dimension names it in the policy first.

### The registry is the folders

`pnpm generate:design` reads every folder and generates each list of themes from them, so a new
theme needs only its folder:

- `@atom63/styles`: `src/themes/index.css` (`./themes`), one `./themes/<id>` export per theme, the
  value table `generated/themes/<id>.json` and the copies the CSS build reads;
- `@atom63/ui-foundation`: `themeRegistry` (with each theme's signature), `themeLevers`, `themeIds`
  and `defaultThemeId` (`themes.generated.ts`),
  which set the `theme` personalization axis, so `Theme`, `THEME_OPTIONS` in
  `@atom63/ui-react/theme` and the `@atom63/create` starter's picker follow;
- the Figma plugin's bundled sources (`apps/figma-plugin/src/sources.mjs`), so the token sync draws
  a mode for it;
- the checks that walk the themes: `check:theme-authoring` (a sound theme folder, no value both modes
  replace, and the brand lists), the computed-style compare, the contrast and scope browser tests
  and the replication benchmark.

Deleting a folder removes its stylesheet, value table and export the same way. `check:generated`
fails when any of these differs from the folders, and on a folder with a stray file, no
`theme.resolver.json`, a `theme.json` that fails `packages/design/schema/theme.schema.json`, or
not exactly one default.

### Themes that pass for a system

`macos` draws today's Mac, for OS63 and for apps that should sit on a Mac without standing out (`aqua` stays the early
Mac OS X). It is a theme like any other, with five rules of its own:

- **It copies measurements, never material.** Colours, sizes and shadows are measured; no font file, icon, wallpaper or
  UI kit asset of the system is in the repository. The text face is `system-ui`, asked of the reader's machine.
- **It is drawn as the system draws it, under WCAG's floor in four places.** White on the system blue (3.4:1 in light mode,
  3.1:1 in dark) and the soft half-strength focus halo have a lower floor of their own, in this theme alone (`floorIn` in
  `packages/styles/src/test/shadcn-floor.ts`). The accent as a picture (a sidebar icon) falls under 3:1 for a light brand such
  as green, and the small grey and red text of a glass menu can fall under 4.5:1 over a window of the opposite mode; no
  test measures those two. `prefers-contrast: more` brings the deeper accent and a solid ring, and
  `prefers-reduced-transparency` solid menus.
- **Its menus are glass under every panel choice.** `solid`, the default, cannot be told from no choice, so it keeps the
  Mac's own glass and `translucent` thins it.
- **The accent follows the brand.** The exact system blue is only for the blue brand (or none); every other brand gives
  its own bright step.
- **Its sizes stop at the phone.** `--a63-environment-desktop` is 1 where the web's sizes apply and 0 in the iOS language
  and on a phone; the theme scales its control sizes by it, so a phone keeps a phone's sizes at any nesting.

`windows` draws Windows 11 in the same way, for OS63's Windows look (`retro` stays Windows 95 and 98):

- **It follows the published guidance and ships none of the system.** Corners are Microsoft's geometry: 4px on controls
  and tooltips, 8px on windows, menus and dialogs. The face is the reader's own Segoe UI Variable.
- **Mica is a flat stand-in.** A window and its sidebar lie on one soft grey ground, and what a window holds brings the
  lighter layer. The wallpaper's hue in that ground is the app's to add.
- **The edge says what a control is.** A button has a hairline and a firmer line at its foot, a field stands on one strong
  line that turns to the accent and doubles on focus, and everything else takes the solid 2px focus rectangle.
- **It leaves sizes alone.** Only the parts Windows sizes itself differ: a 20px checkbox and radio, and a switch whose
  12px knob crosses a 40px track (`--a63-switch-travel`).
- **The accent follows the brand.** The system's own blues are only for the blue brand (or none).

The system's behaviour (button order, shortcuts, window controls) is the `data-a63-os` axis, not the theme, and the
taskbar, Dock and launcher are the app's.

## Systems are not themes

- `macos` / `windows` under `[data-a63-os]` — windowing + launcher geometry and the system's habits (the `macos` and `windows` themes are only looks; a system and a theme work without each other)
- Theme owns **skin character** (gloss, bevel, glow, texture) under `[data-a63-theme]`; foundation owns **shared** dictionaries. OS owns chrome structure (and may compose semantic paint for caption/launcher fills).

## Contract shape

1. Foundation + semantics define base `--a63-*` roles and shared scales.
2. Contracts (`control`, `field`, `overlay`, `surface`, `badge`, …) expose archetype hooks.
3. Theme files assign values under `[data-a63-theme='…']` — including theme-private material.
4. Recipes in `ui-react` consume contracts — no per-theme component branches.

Radius, type scale, and font are **separate personalization axes**, not theme CSS hardcodes. A theme sets only where
radius and font start: `--a63-radius-default` (0 in Retro and Terminal) and `--a63-font-face`. The user's choice wins
over both.

## Value ownership

**Shared scales** (palette, space, radius, type, blur ladder, generic shadow ladder)
live in foundation. **Theme-private material** (gel stacks, bevels, CRT glows,
gloss, scanlines, weather paints) may live in the theme file as scoped context.

Still assign **contracts** (`--a63-control-shadow`, …). Do not invent new
component-facing token trees. Promote a skin stop into foundation only when a
second theme, a contract default, or an adapter needs it.

Day-to-day lanes + promote rules:
[authoring-surfaces.md](./authoring-surfaces.md).
Shared-scale / contract drift (deferred):
[foundation-value-drift.md](./foundation-value-drift.md).

## Authoring guardrails

- **theme-selector-scope** — scope under `[data-a63-theme="<id>"]`.
- **no-fixed-nested-overlays** — no global `position: fixed` pseudos unless scoped to `html`/`body`.
- **light-dark-independent** — mode-dependent paint (aqua/terminal) must declare light and dark; material-only themes may inherit mode from semantics.
- **slot-geometry-through-variables** — shared slot radii/geometry via contract vars, not hardcoded one-offs.
- **no-new-shared-scales** — new palette/space/radius/type/blur **ladders** go in foundation; skin-private stacks in the theme are OK ([authoring-surfaces.md](./authoring-surfaces.md)).
- **brand-tinted material** — prefer declaring `var(--a63-action-primary)` mixes on the theme scope so phosphor tracks brand.
- **neutral mixes in oklab** — a `color-mix()` that takes a surface, text or border color (the mauve, slate, sage, olive and sand neutrals are slightly tinted) mixes `in oklab`, not `in oklch`. Browsers disagree on the hue of a near-gray color, so an oklch mix renders differently in Chrome than in Safari and Firefox. `color-mix-space.browser.test.ts` fails on a tinted neutral in an oklch mix.
- **Storybook coverage** — ThemeMatrix / contact sheets stamp `data-a63-theme` × mode for manual craft review (not a CI gate).

Run `pnpm --filter @atom63/styles generate:tokens` and then `pnpm check:theme-authoring`
after changing a theme.

## Checklist for a new theme or contract hook

1. Prefer remapping an existing contract; add a new contract hook only if the
   [growth rule](./authoring-surfaces.md#css-contract-growth-rule) passes
   (second component + theme/axis need). Skin-private material stays in the theme;
   shared stops go to foundation.
2. Override values in `packages/design/tokens/themes/<id>/theme.resolver.json` (for a new theme,
   add the folder with its `theme.json`, including its `levers` and `defining`) and regenerate: `pnpm generate:design`, then
   `pnpm --filter @atom63/styles generate:tokens` (it builds the CSS from the sources).
3. Ensure recipes already read the contract (or update the recipe).
4. Cover Storybook Themes matrix + harness scenario if app chrome is involved.
5. Update [personalization-axes.md](./personalization-axes.md) ownership notes if the axis checklist changes.

## Adding a brand

A brand is one tonal ramp (`--a63-brand-50` … `--a63-brand-950`) selected by
`[data-a63-brand="<id>"]`. Ids are `b` plus a number; the next one is `b7`. The source of
the brand list is `packages/design/tokens/brand-ramp.resolver.json`. Every other list
below is written by hand, and `pnpm check:theme-authoring` fails while any of them
disagrees with the resolver.

1. **Palette.** Add `color.brand.teal.50` … `color.brand.teal.950` (11 steps; a new brand takes a color name) to
   `packages/design/tokens/foundation/primitives.tokens.json`.
2. **Ramp.** Add a `teal` context to `packages/design/tokens/brand-ramp.resolver.json`
   that maps `a63.brand.<step>` to `{color.brand.teal.<step>}`, like `blue`.
3. **Contrast exceptions.** The base set in `brand-action.resolver.json` fills the primary
   action with step 600 and draws brand text in 600. If white on the new 600 is below 4.5:1,
   or 600 as text on the selected wash is, add a `teal` context there that moves the fill
   (`a63.brand.fill`) and the text to 700, as `green` does (or only the text, as `orange`, `pink` and `rose` do).
4. **Hand-written lists.** Add `teal` to each:
   - `packages/ui-foundation/src/axes.ts` (the brand axis `values`)
   - `packages/styles/src/tokens/contrast.browser.test.ts` (`brands`)
   - `apps/storybook/stories/tokens/color-primitives.stories.tsx` (`BRAND_SCALES`)
   - `apps/docs/src/foundation/token-meta.ts` (`BRAND_SCALES`, with its label) and
     `apps/docs/src/components/foundation/brand-scale-row.tsx` (`BRAND_500`)
5. **Regenerate.** `pnpm --filter @atom63/styles generate:tokens` (brand CSS and manifest).
6. **Check.** `pnpm check:theme-authoring` and `pnpm --filter @atom63/styles test` (the
   contrast test runs every brand). Update the prose that lists the
   brands (blue, orange, green, pink, violet, rose) in [personalization-axes.md](./personalization-axes.md) and the docs
   pages on foundation colors and personalization.
7. **Changeset.** A patch or minor changeset for `@atom63/styles` and
   `@atom63/ui-foundation`.

## Related

- [authoring-surfaces.md](./authoring-surfaces.md) — value ownership + design lanes
- [foundation-value-drift.md](./foundation-value-drift.md) — deferred shared-scale cleanup
- [attribute-runtime.md](./attribute-runtime.md) — who stamps which attributes
- [personalization-axes.md](./personalization-axes.md)
- `packages/styles/README.md`
