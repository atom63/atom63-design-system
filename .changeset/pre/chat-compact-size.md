---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Chat components take `size="sm"`, one type step down for a side panel: set it once on `ChatMessageList` and the messages, steps, sources, approvals and statuses in it follow; `ChatComposer` and `ChatSuggestions` take their own. A turn that arrives fades and rises in, `ChatSuggestions` takes `open` and fades out before it unmounts, and the composer's send, stop and voice icons swap in one cell. With reduced motion each changes at once.
