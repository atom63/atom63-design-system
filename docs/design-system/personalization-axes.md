# Personalization axes

The design system can be personalized along a fixed set of **axes**. Each axis is
attribute-scoped (`data-a63-*`) or a scalar custom property, applied at any scope
and inherited, and owns a specific slice of tokens. Keeping the axes orthogonal —
each owning a distinct concern — is what lets them compose without fighting.

**Single source of truth:** `packages/ui-foundation/src/axes.ts`
(`personalizationAxes`). The runtime value tuples, types, and `defaultUIEnvironment`
in `environment.ts` derive from it. `UIProvider` stamps a subset; the appearance
`PersonalizationController` / `applyPersonalization` stamps the full live set.
This page is a human-readable mirror; the registry is authoritative.

Attribute stamp map (canonical vs OS63/Storybook bridges):
[attribute-runtime.md](./attribute-runtime.md).

## Axes

| Axis | Attribute | Values (default **bold**) | Category | Runtime |
| --- | --- | --- | --- | --- |
| Design language | `data-a63-design-language` | **web**, ios | platform | ✅ |
| Mode | `data-a63-mode` | **light**, dark, system | appearance | ✅ |
| Theme | `data-a63-theme` | **modern**, aqua, macos, retro, terminal, windows | appearance | ✅ |
| Brand | `data-a63-brand` | auto, **blue**, orange, green, pink, violet, rose | appearance | ✅ |
| Input | `data-a63-input` | touch, **pointer**, keyboard | ergonomics | ✅ |
| Density | `data-a63-density` | compact, **comfortable** | ergonomics | ✅ |
| Surface | `data-a63-surface` | **gray**, mauve, slate, sage, olive, sand | appearance | ✅ |
| Surface tint | `--a63-surface-tint` (scalar) | **0%** … 100% | appearance | ✅ |
| Type scale | `data-a63-type-scale` | compact, **normal**, comfortable, large | appearance | ✅ |
| Radius | `data-a63-radius` | **theme**, none, subtle, default, round | appearance | ✅ |
| Panel | `data-a63-panel` | **solid**, translucent | appearance | ✅ |
| Font | `data-a63-font` | **theme**, sans, serif, mono, pixel | appearance | ✅ |
| OS | `data-a63-os` | **macos**, windows | system | ✅ |
| Icon theme | `data-a63-icon-theme` | **realistic**, color, neutral, primary | system | ✅ |

The attributes take a name. In the personalization state (`@atom63/ui-react/theme`) two axes have one
more value, resolved before the stamp: `theme: 'system'` is the look of the chosen system, and
`os: 'auto'` is the system of the visitor's own computer. People pick a theme from `THEME_CHOICES`,
where `Match system` stands in for macOS and Windows, so system and theme never read as one list.

The brand values were `b1`–`b6` and the surface values `n1`–`n6` before they took color names
(b1 blue, b2 orange, b3 green, b4 pink, b5 violet, b6 rose; n1 gray, n2 mauve, n3 slate, n4 sage,
n5 olive, n6 sand). The old values, and the old primitives `--color-b1-*` / `--color-n1-*` (now
`--color-brand-blue-*` / `--color-surface-gray-*`), are removed. Stored personalization state
with an old value still loads as the new name (`parsePersonalization`, `withColorNames`).

*Runtime* = currently stamped by `UIProvider` and/or `PersonalizationController`
(`applyPersonalization`). Catalog-only axes would be declared for planning but not
yet wired — none today.

**Font** sets the family and the weights. `UIProvider` applies both; an app without it sets
`font-family: var(--a63-font-app)` and `font-weight: var(--font-weight-normal)` on its root. Controls
follow through `--a63-control-font-family`, unless the theme sets `--a63-control-font-face` (Terminal's
mono). `pixel` raises normal to 800 and the heavier steps to 900. A component
reads `--font-weight-*` and never writes a weight as a number, or its text stays thin in `pixel`;
`check:single-source` holds that (`weight-literal`).

**Surface tint** is a *scalar* (0–100%), not a discrete attribute: it bends the
neutrals toward the brand hue. Rather than mixing all 24 raw ramp stops (as a
Tailwind app would — 144 mixes), we mix only the **~6 semantic surface/border
tokens** the system actually consumes, in `tokens/semantics.css`, each toward a
**lightness-matched `--a63-brand-*` step** (per production's
`SURFACE_TO_PRIMARY_STEP`: light-1→brand-50, light-2→100, …, dark stops mirror).
That's ~12 `color-mix`es instead of 144, and it resolves correctly because those
tokens sit at the mode scope, co-located with surface + brand + tint on the
personalization root. It reuses the `--a63-brand-*` ramp (this is what earns most
of the ramp's "unused" stops). Themes that re-skin surfaces (aqua/terminal) mix
the same tint into their own page and panel fills.

## What each axis owns — the token build/harden checklist

Status: ✅ built · 🟡 partial · 🔲 planned

**Design language** — *component sizing & interaction feedback only; never color or shape.*
- ✅ control sizing — `--a63-control-height-*`, `--a63-control-padding-inline-*`, `--a63-control-font-size-*`, `--a63-control-font-weight`
- ✅ interaction feedback — `--a63-control-press-transform`, `--a63-control-feedback-ease`
- ✅ nested scopes — a nested `ios` scope takes the iOS sizes and feedback, and a nested `web` scope inside `ios` declares the web values again (a generated `restore` rule in `contracts/environment.css`). A phone scope wins over iOS wherever both apply, at the root or nested
- 🔲 android / desktop recipes (only web + ios today — deferred until a second design language ships)

**Mode** — *luminance.*
- ✅ semantic colors — `--a63-surface-*`, `--a63-text-*`, `--a63-border-*`, action `*-hover` (keys both `.light`/`.dark` class **and** `[data-a63-mode]`)

**Theme** — *visual skin / material: assigns contract knobs under `[data-a63-theme]`, never structure. Theme-private stacks (gel/bevel/CRT) OK; shared scales stay in foundation — see [authoring-surfaces.md](./authoring-surfaces.md).*
- ✅ control / field / overlay material — gloss, shadow, bevel, texture under `[data-a63-theme]`
- ✅ foundation blur scale — `--blur-*` in `tokens/foundation/effects.css` (Tailwind re-references)
- ✅ theme files — `themes/*.css`: `modern`, `aqua`, `terminal`, `retro`
- ✅ nested scopes — every `[data-a63-theme]` scope first declares again, with its default, each token that differs by theme (`tokens/theme-scope.css`, generated), and a theme's rules for scopes below it stop at a nested theme, so a theme nested in another starts from the defaults. A theme re-entered through another (`modern > terminal > modern`) is the known gap (choice C6 in [scope-invariants.md](./audits/scope-invariants.md))
- 🟡 richer per-theme semantic re-skins — aqua/terminal surface rewrites exist; deeper polish is product backlog (architecture OK). Press shadows covered on all four skins. Contract shared-scale drift: [foundation-value-drift.md](./foundation-value-drift.md).

**Brand** — *primary/accent color ramp; only primary switches, status colors stay semantic.*
- ✅ brand ramp — `--a63-brand-50 … --a63-brand-950` (`auto` falls back to blue until wallpaper-derived `--color-auto-*` fills in)
- ✅ primary action — `--a63-action-primary`, `-hover`, `-foreground`, `--a63-brand-text` (in `tokens/brand-action.css`, on `:root` and `[data-a63-brand]`). The per-brand step is `--a63-brand-fill`; the primary action reads it and is declared again on `[data-a63-theme]`, so a theme may set its own primary (Terminal does) without it reaching a theme nested inside
- ✅ brand-derived roles — `--a63-focus-ring`, `--a63-text-accent`, `--a63-selected-accent-*`, `--a63-choice-card-checked-*` and the tinted surfaces and borders (in `tokens/semantics.css`, per mode). A nested `[data-a63-brand]` or `[data-a63-surface]` scope without a mode re-declares them, keyed to the nearest mode scope through the `--a63-if-light` / `--a63-if-dark` switch, so a brand-only or surface-only `UIProvider` recolors them too. The `:root` tokens that read them (widget fills, elevation, control shadows) are declared again on every brand, surface and mode scope (`tokens/theme-scope.css`), and each theme's own values are declared again on those scopes inside it.

**Input** — *pointer ergonomics.*
- ✅ touch target — `--a63-control-min-target`
- 🔲 hit slop / focus affordance (deferred until a touch product needs more than `--a63-control-min-target`)

**Density** — *layout rhythm.*
- ✅ spacing rhythm — `--a63-space-unit`, `--a63-density-scale`

**Surface** — *neutral surface palette (which greys).*
- ✅ surface palette — `tokens/surface.css` remaps `--surface-light-*` / `--surface-dark-*` per `[data-a63-surface]` value

**Surface tint** — *how much brand hue bends those greys.*
- ✅ semantic surface/border tint — `--a63-surface-tint` mixes ~6 semantic tokens toward lightness-matched `--a63-brand-*` steps

**Type scale** — *global typographic scale.*
- ✅ `--typography-scale` via `tokens/type-scale.css`
- ✅ nested scopes — a `[data-a63-type-scale]` scope gets every type step again (per breakpoint and window size), so a nested `UIProvider` rescales its own text

**Radius** — *corner multiplier across the shared ramp.*
- ✅ `--radius-multiplier` via `tokens/radius.css`
- ✅ the theme's own start: `theme` (the default) takes `--a63-radius-default`, 0 in Retro and Terminal and 1 without one; any other value is the user's choice (`--a63-radius-choice`) and wins, in a nested theme too
- ✅ nested scopes — every token built on the multiplier (the `--radius-*` ramp, `--a63-control-radius` and the slots that read it) is declared again on `[data-a63-radius]`, so a nested scope recomputes its corners; themes that set the control radius restate it there

**Panel** — *solid or translucent panel and overlay fills.*
- ✅ `--a63-surface-opacity` via `tokens/panel.css`: 1 when solid, 0.8 when translucent. It scales both stops of the `--a63-surface-panel` and `--a63-surface-overlay` mixes, so cards, menus, popovers and dialogs let what is behind them show through. The macOS theme's menus are glass when solid too, and thinner when translucent
- ✅ backdrop via `tokens/panel.native.css`: `--a63-panel-backdrop` blurs and saturates what shows through a translucent fill (none when solid); `--a63-surface-backdrop` and `--a63-overlay-backdrop` read it by default
- ✅ nested scopes — `[data-a63-panel]` is a colour scope, so a nested scope recomputes its fills
- A theme with its own surface material (aqua, terminal) declares its fills in the theme layer and scales them by the same opacity; it may keep a backdrop of its own

**Font** — *UI type personality.*
- ✅ font family mapping via `tokens/font.css`
- ✅ `theme` (the default) follows the theme: the app takes the theme's face (`--a63-font-face`: Aqua's Lucida Grande, macOS's own system face, Windows' Segoe UI Variable, Retro's Tahoma, Terminal's mono) or sans, and controls take a face of their own where the theme sets one (`--a63-control-font-face`). `sans`, `serif`, `mono` and `pixel` are the user's choice (`--a63-font-choice`) and win over the theme on controls too

**OS** — *the system's habits and chrome frame (window controls, launcher geometry); peer of Theme.*
- ✅ platform conventions — dialog action order and shortcuts, from `packages/design/policies/platforms.json` (`platformConventions`, `platformCommands`), read through `UIProvider os` or the personalization controller; unset, nothing changes
- ✅ window + launcher structure — `os/macos.css` + `os/windows.css` under `[data-a63-os]`
- ✅ caption / launcher chrome paint — `--a63-os-caption-*` / launcher fills composed from semantics (platform-conventional; not a product theme)

**Icon theme** — *OS app-icon presentation (React-consumed).*
- ✅ stamped as `data-a63-icon-theme`; gradients use foundation `--color-*`; primary theme uses `--a63-action-*`

## Principles

- **The theme gives the default; the user's choice wins.** Every appearance axis changes what is
  drawn in every theme, a theme's signature included (Terminal in a serif). A theme value an axis
  also drives is composed with the axis (tint, opacity, `--radius-multiplier`, `--typography-scale`,
  `--a63-density-scale`), never a constant that hides it.
  `packages/styles/src/tokens/axis-coverage.browser.test.ts` checks each axis in each theme and mode.
- **Orthogonal ownership.** No two axes own the same token group. Design language
  owns sizing/feedback; theme owns material skin; panel owns the opacity
  of the panel and overlay fills; radius / type scale / font are
  their own axes; brand owns the primary ramp; mode owns luminance; OS owns chrome
  structure.
- **Inherit, don't reset.** `UIProvider` only stamps the attributes for
  dimensions explicitly passed; the rest inherit from an ancestor/root scope.
  Personalization (brand, theme, surface, …) is typically set once high up via
  the appearance controller.
- **Declare derived tokens on the scope that changes them.** A `var()` inside a
  custom property resolves on the element where it's *declared*, then inherits as
  a resolved value. So brand-derived tokens (`--a63-action-primary`, etc.) are
  declared on `:root, [data-a63-brand]` — not only `:root` — or they'd freeze to
  the base ramp. Apply the same rule when building the surface-tint axis.
  `scope.property.browser.test.ts` checks it for every axis; the causes it found
  and the ones left are in [scope-invariants.md](./audits/scope-invariants.md).
- **Overrides follow the scopes.** A consumer's unlayered override wins on the
  element it is declared on: `:root`, or a scope element. A `:root` override does
  not reach into a nested theme or colour scope (theme, brand, surface, mode,
  `.light` / `.dark`), because the scope declares the colour tokens again; name
  the scope in the override to reach it (`:root, [data-a63-theme] { … }`).

## Naming note

Older persisted personalization used product id `y2k`. Stores migrate that to
canonical `retro` (atom63 persist v2, os63 persist v4). Display label is
**Retro**; CSS aesthetic comments may still describe the bevel as Win98 / early-web.

## Slides are a separate contract

`@atom63/slides` theming uses `--theme-slide-*` (and a small base palette) inside
the slides package — it is **not** driven by `data-a63-theme` / appearance axes.
Do not fold slide tokens into personalization without an explicit bridge.
