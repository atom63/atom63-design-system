---
'@atom63/design': patch
'@atom63/ui-react': patch
---

WidgetAvatar's status dot and WidgetStateFeedback's badge read their small shadow from the design source's `--effect-shadow-sm` instead of the Tailwind alias `--shadow-sm`. They render the same, and the golden cells now carry the shadow, so a native renderer can draw it instead of meeting an unset token.
