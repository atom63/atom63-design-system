---
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
'@atom63/create': patch
---

The brand ramps and the neutral surface ramps take color names. Brand: b1 → `blue`, b2 → `orange`, b3 → `green`, b4 → `pink`, b5 → `violet`, b6 → `rose`. Surface: n1 → `gray`, n2 → `mauve`, n3 → `slate`, n4 → `sage`, n5 → `olive`, n6 → `sand`. Attribute values are the bare names (`data-a63-brand="blue"`, `data-a63-surface="mauve"`, `<UIProvider brand="orange">`); the primitives carry the axis as a prefix, since the Tailwind palette already owns `--color-blue-*`: `--color-b1-500` → `--color-brand-blue-500`, `--color-n2-light-9` → `--color-surface-mauve-light-9`, and the utilities follow (`bg-brand-blue-500`, `bg-surface-mauve-light-9`). The defaults are `blue` and `gray`. No value changes.

Deprecated for one release, removed in the next: the old attribute values `b1`–`b6` and `n1`–`n6` still select the same ramps, the old variables `--color-b1-*` and `--color-n1-*` resolve to the new ones, the old `bg-b1-500`-style utilities still build, and `Brand`, `Surface`, `BrandId` and `SurfaceId` still accept the old ids. `parsePersonalization` and the personalization controller read an old id, stored or passed, as its color name, and the new `withColorNames` export from `@atom63/ui-react/theme` does the same for a state you read yourself. The Appearance panel's last brand is labelled Rose (was Red). The Figma sync writes the new names only.
