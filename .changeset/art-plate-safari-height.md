---
'@atom63/ui-react': patch
---

A card-sized ArtPlate grows with its text in Safari. The card's shape was an `aspect-ratio` on the clipped plate, which Safari
does not let grow, so text longer than the shape was cut off at the bottom.
