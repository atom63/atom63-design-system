---
'@atom63/agent': minor
---

A stopped answer now has its own status. `stop()` keeps the assistant message as `stopped`, with whatever had arrived, where it used to be marked `complete` or, with nothing in it, removed. `retry` also accepts a stopped answer, and one stopped before its first word is left out of the history sent to the transport. A host that shows typing dots for an empty answer should check for `streaming` first. `AgentPublicError` gains an optional `resetsAt`.
