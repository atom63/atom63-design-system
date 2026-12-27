---
'@atom63/design': minor
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

`ChatComposer` and `ChatMessage` take a `quote`: the text the reader selected to ask about. The composer shows it on the field with a remove button (`onQuoteRemove`), and the message shows it above its words. `ChatSources` with a single `ChatSource` shows it on one line with nothing to unfold. On a phone, `AppView layout="phone"` ends above the on-screen keyboard and puts its tab bar away while it is up, so a docked composer stays in sight; `useKeyboardInset` does the same for a view of your own.
