---
'@atom63/ui-react': patch
'@atom63/design': patch
---

FeedbackState draws its spacing, sizes, icon tile and type from a recipe; the loading and error tiles are
drawn by the recipe. Its private `--feedback-*` custom properties become the slots
`--feedback-state-accent`, `--feedback-state-gap` and `--feedback-state-padding`. No computed style
changes.
