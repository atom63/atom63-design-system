# Thread 2026-12-27: agent UI patterns the products asked for

A project thread. YZ asked which agent patterns our products need ("都有一些agent相关的设计需求和pattern"). Two reported bugs
in ChatComposer were checked and fixed first. A plan in three batches with mock-ups followed, and YZ chose to build all
three in a row ("三批连着做").

## Outcome

- #1049: Stop no longer sends the draft, and the Enter that picks a word in an input method no longer sends in Safari.
- #1052: `ChatStatus` (working with seconds, waiting, stopped, error, blocked), a `stopped` status in `@atom63/agent`,
  `signed-out` and `limit` in `FeedbackState`, and stopped or failed replies in the chat-panel block.
- #1053: `ChatChange` (one change, Compare, Undo and Redo), quotes in `ChatComposer` and `ChatMessage`, one source on
  one line, the `sm` size and transitions across the chat components, and `useKeyboardInset` for a phone's keyboard.
- The pull request with this record: `AgentRegion` marks the control an agent is on and calls `onTakeOver` when the
  person steps in, `onStep` in `@atom63/agent/page-controls` feeds it, and the blocks `prompt-card` and `ask-elsewhere`
  let a reader copy a prompt or a page, or open it in Claude or ChatGPT.
- The pull request after YZ's comments on the takeover screenshot: no sparkles icon for the assistant anywhere, an even
  inset around the composer's Stop button, the text closer to the plus, and a sheen on ChatSteps' label while steps run.

## Decisions

- YZ, 2026-12-27, on which batches to build (card): "三批连着做".
- YZ, 2026-12-27, on the sparkles avatar: "不要用这种很cheap的icon". The thread's reading: no stock AI icon, so replies are
  plain text without an avatar; `assistant-icons.test.mjs` fails on a new one.
- YZ, 2026-12-27, on the composer: "这个spacing奇怪" (plus to placeholder) and "pr and py not looking good" (Stop).
- The thread's own, open to change: a change that can be undone is made and shown (`ChatChange`), and only what cannot
  be undone is asked about (`ChatApproval`). A picker between several versions, a toolbar on selected text and a
  word-by-word reveal stay in the products until a second one needs them.

## Gotchas worth keeping

- Don't outdent a control from inside a component: `ChatConversation` clips at its edge, which cuts the touch
  target. The outdent sits in the chat-panel block, and a transcript in ChatConversation needs an inline inset.
- A native.css rule may not override a property its recipe sets (the golden cells fail); move a neighbour instead.
- When Stop makes the host go idle inside the click, the button becomes a submit button before the browser acts on that
  click, and the draft is sent. The Stop click calls `preventDefault`.
- A browser marks an event a script sends as untrusted, but the `input` and `change` a scripted click causes on a
  checkbox as trusted. `AgentRegion` listens to `beforeinput`, keys, pointers and clicks with no pointer, never those two.
- A closed Select renders its list only when asked, which takes a moment. `page-controls` asks for it before `onStep`, so
  a person who steps in there is never overwritten.
- `position: absolute` with a negative margin or outset passes on a wide screen and overflows at 320px. The craft test
  and `contract-axes` find it; run both for a new component before the first push.
- `https://claude.ai/new?q=` and `https://chatgpt.com/?q=` fill the message box but are not documented for the web.
  ChatGPT sends at once for a visitor who is signed out. The block copies text too long for a link instead.
- The baseline workflow hung once on `toggle.stories.tsx`, a story the branch had not touched, until its 30-minute
  timeout; one more dispatch of the same commit passed. A run past 20 minutes is worth a look at its log.

## Open

- Not tried with a real input method in Safari, or a real iPhone's keyboard.
- `AgentRegion` hears the clicks of assistive technology by their shape (a trusted click with no pointer); no screen
  reader was run.
- No product uses these yet. They reach the products with the next beta.
