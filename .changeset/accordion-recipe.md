---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

Accordion's stylesheet is now generated from its recipe in `packages/design` (ADR 0010). Its translucent trigger fills (hover and open, where a theme does not set its own) now mix with `transparent` in oklab instead of oklch, which removes Chromium's faint red cast in terminal dark; nothing else draws differently. Accordion's contract now lists `hover` among its states: a trigger takes the trigger hover fill under a pointer.
