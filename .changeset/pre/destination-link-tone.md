---
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
'@atom63/create': patch
'@atom63/cli': patch
---

`DestinationLink` takes `tone="muted"`: it rests in the secondary text color and comes to full contrast on hover, like a muted ghost Button, for footer and meta links beside muted text. The default `neutral` is unchanged. The contract lists the tones (`destinationLinkTones`). The portfolio starter's footer and resume links use it instead of raw anchors; the resume links now open in a new tab, as external destinations do.
