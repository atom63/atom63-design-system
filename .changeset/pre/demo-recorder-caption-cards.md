---
'@atom63/demo-recorder': minor
---

Caption cards: `d.caption()` now draws in a band under the video by default, in the stage colour, so no UI is covered (`captions: { place: 'overlay' }` keeps the lower third; the `spec` style still uses it). Comparison scenes take `captions: { intro, before, after, end }`. A card longer than two lines is an error, a card shown for less time than it takes to read is warned about, and every captioned video also gets an `.srt` of its cards.
