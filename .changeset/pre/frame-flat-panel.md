---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/design': patch
'@atom63/mdx': patch
---

FramePanel takes `surface="none"`: a flat panel with no fill and no shadow, for a tray that holds a
single panel, so the tray's fill and edge are the block's one boundary. The MDX Notice and Sequence
blocks (Callout, KeyIdea, Steps, Timeline) use it instead of restyling the panel from
`@atom63/mdx`'s stylesheet, which set `--a63-surface-shadow` by hand. They look the same.
