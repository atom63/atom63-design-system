# Thread 2026-12-24: Retro and Terminal from real references

A project thread. Modern had been matched to shadcn and Aqua to Mac OS X 10.0, both against full references; Retro
and Terminal had not. YZ asked for a self-check of those two before reviewing the themes.

## Outcome

- Retro follows Windows 95 and 98, measured on native-size screenshots: one #c0c0c0 face, white and near-black bevel
  pixels, white sunken fields, the navy caption bar, the default button's black frame, embossed disabled labels,
  block progress, pale yellow tooltips, Tahoma where it is installed. Its source already named this era.
- Terminal follows a one-colour CRT of the DEC VT220 kind: one mono face, the brand in a few intensities, reverse
  video for what is chosen, thin lines, a glow only on lit blocks in dark. Light is the terminal's reverse screen.
- Both now follow the radius axis everywhere, so Switch, chat suggestions and the send button are square with them.
- Modern and Aqua: no token changed value, over 240 settings compared before and after.
- Retro's dark menu highlight used to vanish at a high surface tint; that pinned contrast cause is gone, and the
  others cover fewer contexts.

## YZ's decisions

- "我review前你先做一个自检查吧，前两个theme都有完整的ref推到优化过，但是后两个没有".
- Which original to follow was not said. Windows 95/98 and the VT220 were chosen from what the themes already claimed.

## Gotchas worth keeping

- A theme that sets a token some other scope also sets leaks it into a nested theme. `--a63-action-primary` was one;
  the per-brand step now lives in `--a63-brand-fill`, and the primary is declared again on every theme scope.
- A token a theme sets in dark only is not declared again on nested modes. Set its light value too, even when it
  equals the fallback.
- A theme alias to a type size or weight goes stale under a nested type scale, font or design language. Give the
  recipe a unitless cap (`--a63-dialog-caption-size`) and let it read the live size.
- `plate-palette.mjs` picks text against one bound for every theme's fills. A theme far from it (Retro's mid grey)
  needs its own row in `THEME_SURFACES_APART`.
- A primary that depends on the mode cannot live in Figma's `brand` collection. The three primary variables moved to
  `semantics`; the old ones show as extra on the next sync.
- A theme's `*.native.css` comes before its generated rules in the same layer. An override there needs the theme
  attribute twice (`[data-a63-theme='retro'][data-a63-theme]`), or it silently loses, as the forced-colors block did.
- A theme that fixes a fill a state used to change (the command field on focus) must move that state to another
  property, and a theme with no border needs its own danger line wherever a part shares edges (InputOTP).

- `calc(var(--radius) - 2px)` goes negative once a theme is square. CSS clamps it; the golden cells and Figma do not,
  so `recipe-values.mjs` clamps a negative corner itself.
- A migration must not read a stored value as a choice while the app still ships the old default. The controller
  writes its version only once the app's `defaultState.radius` is `theme`.
- A generated contract types a default by the plural of its axis; irregular plurals (radius, radii) need the generator
  to know them, or the type widens to `string`.

## Follow-up: square by default

- The radius axis got `theme`, the new default, like the font axis: Retro and Terminal set `--a63-radius-default: 0`,
  and a radius the reader picks wins. The project coordinator took this reversible choice on the thread's
  recommendation; YZ has not answered it.
- Retro: yellow stars with a black outline; the outlined Item, chat attachment and approval card are etched like a
  Windows group box. In the reference those are frames around content, not raised blocks, so they get no bevel.

### For the apps, with the next beta

- `atom63-vite`, `apps/atom63.io/src/stores/personalization-store.ts`: default `radiusScale: 'theme'`, persist version
  4 to 5, a stored `'default'` becomes `'theme'`, as the font migration does.
- `atom63-vite`, `apps/os63/src/stores/personalization-store.ts`: add `theme` to `RADIUS_SCALES`, make it the default,
  version 6 to 7 with the same migration, and drop the `none` that its Retro and Terminal defaults force.
- `atom63-vite` Storybook: `THEME_RADIUS_SCALE` in `widget-story-helpers.tsx` can go; the preview's radius default
  becomes `theme`.
- `atom63-tools`, `src/hooks/usePersonalization.ts`: `radius: 'theme'`. The controller then migrates stored settings.
- `atom63-learn` is paused; its store (`learn-appearance-menu.tsx`) needs the same when it resumes.
- An app that skips this keeps today's corners. Nothing breaks.

## Follow-up: Retro's groove in dark

- The dark half of the etched line vanished because the face was too dark, not because the line was too light: on
  L 0.285 even black reads 1.46 to 1. The face moved to `surface.dark.6` and the line to near black, about 1.8 to 1.
  A blacker line on the old face was tried and looks the same as before.
- A lighter dark face pulls everything drawn on it: accent, danger, info and tertiary text, the field edge, the
  muted and hover fills and the today dot moved with it. `contrast.browser.test.ts` holds both lines at 1.7 to 1.

## Open

- YZ's review of both looks, and the beta that carries them.
- Not checked: Tahoma as Windows draws it.
