---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/cli': patch
---

Removes `ArtPlate`, `LayeredScene` and `Spot`, with their contracts, types and `recipes/*.css` files. No template or app used them, and a hero or an illustration is something each product designs for itself.

Migration: for a picture with text on it, use `Image` (with `sources` for a phone crop) and your own text in one grid cell, or `Card` with `CardMediaOverlay`. For layers over it, add them to the same cell, with `aria-hidden` and `pointer-events-none` on a decorative foreground. For an empty or first-run screen, put your own picture in `EmptyMedia`; the `--a63-category-*` palette stays.
