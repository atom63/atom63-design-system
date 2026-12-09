---
'@atom63/styles': patch
---

Nested scopes now resolve tokens as the root does. Pages that set each axis once on `<html>` render exactly as before. What changes for nested setups:

- **Window size and type scale.** A `[data-window-size]` or `[data-a63-type-scale]` scope inside another, or inside a phone or iOS scope, gets its own type steps, text roles, control font sizes and menu item font size. Before, the outer window size or scale won.
- **Theme.** A theme nested in another starts from the defaults (the new generated `tokens/theme-scope.css`), so it no longer inherits the outer theme's shadows, gloss, borders, radii or widget material. Each theme's rules for brand, surface, mode and radius scopes below it stop at a nested theme.
- **Brand, surface and mode.** These scopes inside a theme keep that theme's values: every theme now has a generated rescope rule, and modern and retro gain one. `:root` tokens that read a brand, surface or mode value (widget and weather fills, elevation, control shadows, status and badge foregrounds) follow a nested brand, surface or mode scope.
- **Radius.** The control radius family follows a nested radius inside a theme. A phone's inset-group radius follows a nested radius. A radius scope other than `none` restores the menu gap, popup padding and item radius under a `none` scope.
- **Design language.** A nested iOS scope gives the press transform and the choice and trigger feedback easing their iOS values.

New tokens: `--typography-*-font-size-unscaled` and `--typography-*-line-height-unscaled`, the unscaled type steps the scaled ones are computed from. They are internal.
