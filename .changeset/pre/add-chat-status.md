---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
'@atom63/design': minor
---

Add `ChatStatus`, one line that says where an assistant's work stands: what it is doing, with a slow sheen and the seconds from `startedAt`, or why it is waiting, stopped, failed or blocked (a limit used up, signed out), with room for one action. Set `announce={false}` for the rows of a list. `UILabels` gains `elapsed`, and `FeedbackState` gains the `signed-out` and `limit` states. ChatApproval's guidance now says to ask only before what cannot be undone.
