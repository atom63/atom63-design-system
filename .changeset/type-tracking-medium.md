---
'@atom63/styles': minor
'@atom63/ui-react': patch
---

Text roles carry tracking and a medium weight. Every role has `--a63-type-<role>-letter-spacing` (0 for labels and running text, −0.01em at `headline` to −0.03em at `large-title`, after the Geist type system) and `--a63-type-<role>-font-weight-medium` (500); the `text-<role>` utilities now set tracking with the size, and `text-<role>-medium` sets the medium weight (#809, #810). Components that drew labels at a literal 500 read `--font-weight-medium` instead; nothing renders differently.
