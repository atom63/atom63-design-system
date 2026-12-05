---
'@atom63/styles': minor
'@atom63/ui-ios': patch
---

Public entry points for the layers, elevations and overlay material, and four tokens consumers were already reading from the internal tier.

- New public layer `--a63-layer-chrome` (900), between modal and popover, for a dock, tab bar or player bar that stays on screen and usable while a dialog, sheet or drawer is open. Pair it with `--a63-overlay-inset-bottom`. `Z_LAYERS.chrome` carries the number.
- Tailwind utilities for the public layers (`z-raised`, `z-sticky`, `z-overlay`, `z-modal`, `z-chrome`, `z-popover`, `z-tooltip`, `z-toast`, `z-max`) and elevations (`shadow-elevation-1` to `shadow-elevation-4`), so stacking and depth no longer need `z-(--a63-layer-…)` or fall back on `z-50` and `shadow-lg`.
- `material-overlay` paints the floating material of menus and dialogs in one utility: the fill, the theme's gloss and texture, the border, the backdrop and elevation 3. A dock or command bar of your own no longer reads the internal `--a63-overlay-gloss`, `--a63-overlay-texture-*` or `--a63-overlay-shadow`.
- `--a63-text-tertiary` joins the public roles, for text a reader can do without (timestamps, counts, hints). On iOS it is `AtomTokens.Color.textTertiary`.
- `--a63-control-min-target` (the smallest hit target for the current input) and `--a63-viewport-height` (100dvh where supported) join the public environment group, read-only.
