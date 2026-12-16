---
'@atom63/design': patch
'@atom63/styles': patch
'@atom63/eslint-plugin': patch
---

The OS chrome tokens (`--a63-os-*`: title bar and caption-button geometry, launcher sizes, the Windows caption and taskbar paint) are now design data: `@atom63/design`'s `tokens/os.resolver.json`, an `os` axis with `macos` (the default, also on `:root`) and `windows` contexts, built to `@atom63/styles`'s `tokens/os.css`. The keywords and the 100% sizes DTCG has no type for are in `os.native.css`. `@atom63/styles/os/macos` and `/os/windows` import it and keep only the legacy `--os-*` aliases and the Windows slot rules. The Windows caption and taskbar paints now mix in oklab, so on a tinted surface (mauve, sage, sand) they keep its hue instead of drifting toward red; gray is unchanged. macOS no longer declares `--a63-os-flyout-width-start-menu: unset`, which never resolved and did nothing. The tokens now sit in the `a63.tokens` cascade layer like every other token, and appear in the token manifest (tier internal), so `@atom63/eslint-plugin` now knows them as internal tokens.

The Windows caption and taskbar paints also recompute in a nested color scope: a `[data-a63-surface]`, `[data-a63-brand]`, `[data-a63-mode]` or `[data-a63-theme]` region inside `[data-a63-os='windows']` used to keep the colors the Windows element resolved (a mauve region showed gray captions, a dark region light ones). A new resolver extension, `gate`, re-declares those tokens on every color scope behind an internal `--a63-if-os-windows` switch, so they resolve only where the nearest OS scope is Windows and stay unset under macOS.

The Windows caption and taskbar hover fills step down from 9% to 6% of the text color, the weight of Windows 11's subtle hover fill. At 9% the caption glyph fell to 4.45:1 on its hover fill in the Terminal theme's dark mode; at 6% it holds 4.5:1 everywhere.
