---
'@atom63/ui-react': patch
---

Empty's and Alert's stylesheets are now generated from their recipes in `packages/design` (ADR 0010). Their translucent fills now mix with `transparent` in oklab instead of oklch. Chromium dropped the hue of a nested mix in oklch and painted it with hue 0, which gave a faint red cast. Where the fill came out reddish, it now keeps the surface's own hue: Empty's block in the aqua and terminal-dark themes, and Alert's hovered action in terminal dark. Nothing else draws differently.
