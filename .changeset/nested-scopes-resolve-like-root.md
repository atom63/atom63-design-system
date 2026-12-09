---
'@atom63/styles': minor
---

Nested scopes now resolve tokens as the root does.

**Breaking: a `:root` override no longer reaches into a nested theme scope.** Each `[data-a63-theme]` scope (a `UIProvider` with `theme`, or any element with the attribute) now declares every theme-dependent token again from its default. An unlayered override on `:root` or on the scope element still wins there, but a `:root` override stops at a nested theme or colour scope; brand, surface and mode scopes already worked that way. Nine public tokens are affected inside a nested theme: `--a63-surface-page`, `--a63-surface-panel`, `--a63-surface-control-hover`, `--a63-text-primary`, `--a63-text-secondary`, `--a63-text-tertiary`, `--a63-border-subtle`, `--a63-border-input` and `--a63-selected-foreground`.

Before:

```css
:root {
  --a63-surface-page: oklch(0.99 0 0); /* also reached every nested theme scope */
}
```

After, name the scope to keep the override inside it:

```css
:root,
[data-a63-theme] {
  --a63-surface-page: oklch(0.99 0 0);
}
```

**iOS and phone pages: the switch is larger.** `<html data-a63-design-language="ios">` and `data-a63-form-factor="phone"` now give the switch the iOS thumb (1.375rem instead of 1rem, 1.6 wide on a phone), as a nested iOS or phone scope already did.

Other pages that set each axis once on `<html>` render as before; aqua's light menu highlight now sets `--a63-menu-highlight-background` to the value the menu recipe already fell back to. What changes for nested setups:

- **Window size and type scale.** A `[data-window-size]` or `[data-a63-type-scale]` scope inside another, or inside a phone or iOS scope, gets its own type steps, text roles, control font sizes and menu item font size. Before, the outer window size or scale won.
- **Theme.** A theme nested in another starts from the defaults (the new generated `tokens/theme-scope.css`), so it no longer inherits the outer theme's shadows, gloss, borders, radii or widget material. Each theme's rules for brand, surface, mode and radius scopes below it stop at a nested theme.
- **Brand, surface and mode.** These scopes inside a theme keep that theme's values: every theme now has a generated rescope rule, and modern and retro gain one. `:root` tokens that read a brand, surface or mode value (widget and weather fills, elevation, control shadows, status and badge foregrounds) follow a nested brand, surface or mode scope.
- **Radius.** The control radius family follows a nested radius inside a theme. A phone's inset-group radius follows a nested radius. A radius scope other than `none` restores the menu gap, popup padding and item radius under a `none` scope.
- **Design language.** A nested iOS scope gives the press transform and the choice and trigger feedback easing their iOS values. A `web` scope inside an iOS one takes the web sizes, type, weight, icons, row padding, feedback easing, press transform and switch thumb again (before, it kept every iOS value). Where phone and iOS both apply, phone's control sizes win at any depth, as on `<html>`.
- **Density.** A density scope under a `none` radius keeps the menu flush (no gap or popup padding).
- **Aqua.** A light scope inside dark aqua drops the dark menu highlight, and aqua nested in a dark page gets it.

New tokens: `--typography-*-font-size-unscaled` and `--typography-*-line-height-unscaled`, the unscaled type steps the scaled ones are computed from. They are internal.
