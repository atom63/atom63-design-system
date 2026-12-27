# Thread 2026-12-26: an agent that operates the page's controls

A project thread. YZ shared a post launching Tahoe UI ("研究下这个"), a React design system built on Vercel's UI SDK,
whose agent sets the values of the controls on the page. The thread proposed a spike on our own controls and YZ
approved it ("可以做"). After a trial with real models YZ chose to merge it as beta ("合并，标成 beta"), #1046.

## Outcome

- `@atom63/agent/page-controls`: `createAgentControls(getRoot)` gives a host `read()` and `act(step)` for Input, Select,
  Switch and Button in one region. It finds a control by its accessible name and acts through DOM events, so the
  app's own handlers run and no component changed.
- `data-agent-confirm` on a control makes `act` ask first. The approval holds for one run of that step, and only while
  the region still reads as it did when the person was asked. `data-agent-hidden` and `data-agent-secret` keep a
  control or its value from the agent.
- The story "Templates / Blocks / Chat panel / Agent controls": a settings form beside `ChatPanel`. The conversation is
  scripted; the control calls are real.
- The entry point was `./controls` while it was a spike. It became `./page-controls` before the merge, so nobody takes it
  for UI components.

## With a real model

YZ chose to try a real model before deciding ("先接真实 model 再定", with Haiku 5.5 and Sonnet 5.6). A settings page
with 17 controls took 30 requests: impossible ones, relative ones, a refused approval, an instruction planted in a
field, two in Chinese. Both models did all 30 as asked and none pressed a guarded button it was not asked to. A
second round of 8 harder ones, after adding `description` to what `read` returns, also passed on both. Each request
ran once per model, and the model was a subagent calling the two tools through a shell, not a product's own tool calls.

- Both models guess a select's label first ("Private"), then take the right one from the error's list. It costs one
  step and shows as a failed step in the chat. `read` does not list the options because rendering a closed list sends
  a change event through the app's form.
- With three rows all named "Role" and "Remove", both asked which one was meant and changed nothing.
- Without the description, Sonnet could not say whom "Show drafts" affects.

## Gotchas worth keeping

- UI SDK's bridge sees only UI SDK controls, so it cannot be put on Base UI controls.
- Base UI's closed Select takes a value through its hidden form input (the autofill path). This relies on Base UI
  internals (1.6); the package's tests run the real components so an upgrade that breaks it fails.
- An approval tied only to an element is unsafe: the app can reuse a button for another row, or the form can change
  after the person was asked.

## Open

- No app uses it yet; the entry point stays beta until one does.
- No Firefox or WebKit run.
- `ChatPanel` has no place for a failed reply's message, and draws a corrected guess as an error.
- A Select with several values is not supported, and one with a `name` whose list was opened and closed cannot list
  its options.
- `ChatApproval` in `ChatPanel` has no place for a description, such as the values about to be saved.
