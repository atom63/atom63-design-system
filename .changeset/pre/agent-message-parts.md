---
'@atom63/agent': minor
---

Message parts beyond text. A message now holds reasoning, tool calls, sources, files and data parts in
the order they streamed, from new transport events (`reasoning-delta`, `tool-input-*`,
`tool-approval-request`, `tool-output-*`, `source`, `file`, `data`). Tool calls that ask for approval
wait for `runtime.respondToApproval()`, and the last answer continues the same assistant message.
`send` takes `files`. Transport messages carry `parts` next to `content`. A run that ends with only a
tool call or reasoning now completes instead of failing as empty. `applyPartEvent`,
`getPendingApprovals` and `hasContent` are exported for hosts and tests.
