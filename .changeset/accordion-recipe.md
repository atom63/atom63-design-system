---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

Accordion's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). Its translucent trigger fills (hover and open, where a theme does not set its own) now mix with `transparent` in oklab instead of oklch, which removes Chromium's faint red cast in terminal dark; nothing else draws differently. Accordion's contract now lists `hover` among its states: a trigger takes the trigger hover fill under a pointer.

Accordion now keeps its `a63-Accordion` root class when it is given a `className` (the MDX `Accordion` block passes one), so its recipe rules, which are scoped to the root, reach its triggers there too.
