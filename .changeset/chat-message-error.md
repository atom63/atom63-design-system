---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

`ChatMessage` has an error state: pass `error` (the reason, such as `message.error?.message` from `@atom63/agent`) and it shows under the reply in the danger text colour, with a replaceable `errorIcon`, sets `data-state="error"`, and hides the empty content of a reply that failed before any text arrived. Put the retry button in `actions`. The contract lists the `error` state and the `chat-message-error` slot.
