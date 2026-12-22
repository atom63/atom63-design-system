---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/styles': minor
---

GridChrome, GridRule, GridGuides, GridCrosshair and a grid Container draw their hairlines from a new `grid-chrome` recipe. The tone colours moved out of TypeScript into the design source: six mix weights (`--a63-mix-grid-line`, `-guide`, `-mark` and their `-quiet` versions for the subtle tone), mixed in oklab. The tone `default` is now `neutral` (`default` stays as an alias), and `gridChromeStyle()` is deprecated: it returns the `style` it is given, since the recipe draws the tone and line style from the chrome's `data-tone` and `data-line-style`. The `--a63-grid-*` variables still override a colour, the line style or the hairline width. Guides and crosshairs are placed by logical sides, so the frame mirrors in right-to-left text. A rule, guides or grid Container outside any GridChrome take the neutral tone, so a grid Container on its own draws its rails at the neutral line weight instead of the full subtle border. The rails sit one layer above the header layer (`--z-layer-header` + `--z-layer-raised`).
