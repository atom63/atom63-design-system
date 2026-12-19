---
'@atom63/ui-react': minor
'@atom63/styles': minor
'@atom63/ui-foundation': minor
'@atom63/design': patch
---

Draw Image's edge, UIProvider's scoped text, MediaLightbox's on-media chrome and the appearance panel's colour sliders from recipes (`packages/design/components/{image,ui-provider,media-lightbox,color-slider}`), and export their contracts from `@atom63/ui-foundation`. Image, UIProvider and MediaLightbox compute the same styles as before.

The slider rail and knob take their corners from two new track tokens, `--a63-track-rail-radius` and `--a63-track-knob-radius`: a pill by default, the control radius in the retro and terminal themes. Slider and the colour sliders now share one shape per theme, where the colour sliders used to draw their own square corners in retro and terminal. The colour sliders' inline colours are now `--color-slider-track`, `--color-slider-track-rtl` and `--color-slider-thumb` (were `--a63-color-slider-*`). MediaLightbox's view transition reads `--a63-motion-ease-emphasized` without a literal fallback.
