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

## Open

- Both themes are square only at radius `none`. At the default radius an app gets rounded controls. Whether these
  two themes should default to square is YZ's call.
- YZ's review of both looks, and the beta that carries them.
- Not checked: Tahoma as Windows draws it. Weakest points: rating stars turn brown in Retro light, and Item, the
  chat attachment and the approval card keep one flat line in Retro where Windows would bevel them.
