# Thread 2026-12-26: an agent that operates the page's controls (spike)

A project thread. YZ shared a post launching Tahoe UI ("研究下这个"), a React design system built on Vercel's UI SDK,
whose agent sets the values of the controls on the page. The thread proposed a spike on our own controls and YZ
approved it ("可以做"). It is a draft pull request: YZ decides after trying the demo whether it goes into the system.

## Outcome

- `@atom63/agent/controls`: `createAgentControls(getRoot)` gives a host `read()` and `act(step)` for Input, Select,
  Switch and Button in one region. It finds a control by its accessible name and acts through DOM events, so the
  app's own handlers run and no component changed.
- `data-agent-confirm` on a control makes `act` ask first. The approval holds for one run of that step, and only while
  the region still reads as it did when the person was asked. `data-agent-hidden` and `data-agent-secret` keep a
  control or its value from the agent.
- The story "Templates / Blocks / Chat panel / Agent controls": a settings form beside `ChatPanel`. The conversation is
  scripted; the control calls are real.

## Gotchas worth keeping

- UI SDK's bridge sees only UI SDK controls, so it cannot be put on Base UI controls.
- Base UI's closed Select takes a value through its hidden form input (the autofill path). This relies on Base UI
  internals (1.6); the package's tests run the real components so an upgrade that breaks it fails.
- An approval tied only to an element is unsafe: the app can reuse a button for another row, or the form can change
  after the person was asked.

## Open

- YZ's decision: into the system, or closed.
- No real model has driven it. No Firefox or WebKit run.
- A Select with several values is not supported, and one with a `name` whose list was opened and closed cannot list
  its options.
- `ChatApproval` in `ChatPanel` has no place for a description, such as the values about to be saved.
- The part renames in #1045 touch the names this story and its tests import.
