---
'@atom63/ui-react': patch
'@atom63/ui-foundation': patch
---

Carousel's stylesheet is now generated from its design recipe (`packages/design/components/carousel/recipe.json`) and `carousel.native.css`, with no change to its computed styles. Carousel's contract lists a `current` state, the page dot of the slide that shows.
