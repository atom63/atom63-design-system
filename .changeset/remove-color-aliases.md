---
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

The deprecated brand and surface aliases kept for one release are removed. The attribute values `b1`–`b6` and `n1`–`n6` no longer select a ramp (an element with `data-a63-brand="b2"` keeps the ramp it inherits, `blue` when no ancestor sets one), the variables `--color-b1-*` … `--color-b6-*` and `--color-n1-*` … `--color-n6-*` and their Tailwind utilities (`bg-b1-500`, `text-n2-light-11`) are gone, `Brand`, `Surface`, `BrandId` and `SurfaceId` accept only the color names, and `personalizationAxes.brand` and `.surface` no longer carry `deprecatedValues`. Use the color names: `blue`, `orange`, `green`, `pink`, `violet`, `rose` and `gray`, `mauve`, `slate`, `sage`, `olive`, `sand`.

`withColorNames` stays: stored state with an old id still loads as its color name through it and through `parsePersonalization`. Its input now takes any string for `brand` and `surface`. The personalization controller no longer maps an old id passed as its default state or to a setter, since the types no longer accept one.
