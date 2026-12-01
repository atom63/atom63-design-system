---
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
'@atom63/create': patch
'@atom63/cli': patch
---

`CardLabel` takes `tone="muted"`, which rests the label in the secondary text color for a kicker or meta line; the default `neutral` is unchanged. The card contract lists the tones (`cardLabelTones`). The site and portfolio starters use it instead of repainting the label with `text-muted-foreground`.
