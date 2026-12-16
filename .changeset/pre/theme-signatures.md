---
'@atom63/ui-foundation': minor
'@atom63/design': patch
---

Every theme states its signature. `policies/theme-levers.json` names the levers a theme can turn (paint, edges, depth, material, corners, type and focus) and which token names belong to each; each theme's `theme.json` says how it turns every lever its tokens touch and which one or two make it recognisable. `pnpm generate:design` fails when a theme sets a token no lever names, or when its signature leaves out a lever it turns or describes one it does not. `themeRegistry` in `@atom63/ui-foundation` carries each theme's `levers` (with how many of its tokens fall under each) and `defining`, and the new `themeLevers` export lists the levers.
