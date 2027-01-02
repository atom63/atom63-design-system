# @atom63/agent

## 0.3.0-beta.5

### Patch Changes

- [#1156](https://github.com/atom63/atom63-design-system/pull/1156) [`58f1e42`](https://github.com/atom63/atom63-design-system/commit/58f1e42516c0b55c63ea9b00c822e7d110ef6181) Thanks [@atom63](https://github.com/atom63)! - The npm descriptions and the top of each README say what the package is for, how to install it and how to use it.

## 0.3.0-beta.4

### Minor Changes

- [#1055](https://github.com/atom63/atom63-design-system/pull/1055) [`75555f7`](https://github.com/atom63/atom63-design-system/commit/75555f708ceebb36278285636442cab768d3a062) Thanks [@atom63](https://github.com/atom63)! - `createAgentControls` takes `onStep`, called before a step touches its control: show the person where the agent is, hold the step, or return `false` to leave it undone.

- [#1046](https://github.com/atom63/atom63-design-system/pull/1046) [`c9cd54f`](https://github.com/atom63/atom63-design-system/commit/c9cd54f340f2107a78cedc56cd0ea870a95ad193) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/agent/page-controls`: `createAgentControls` lets an agent read and operate the Input, Select, Switch and Button controls in one region of a page, and `isAgentEvent` tells its changes from a person's. A control marked `data-agent-confirm` runs only with an approval the person gave.

- [#1052](https://github.com/atom63/atom63-design-system/pull/1052) [`c12dae3`](https://github.com/atom63/atom63-design-system/commit/c12dae3c9c5370b38444a9330ff72b1180d5c4a5) Thanks [@atom63](https://github.com/atom63)! - A stopped answer now has its own status. `stop()` keeps the assistant message as `stopped`, with whatever had arrived, where it used to be marked `complete` or, with nothing in it, removed. `retry` also accepts a stopped answer, and one stopped before its first word is left out of the history sent to the transport. A host that shows typing dots for an empty answer should check for `streaming` first. `AgentPublicError` gains an optional `resetsAt`.

## 0.3.0-beta.3

### Minor Changes

- [#842](https://github.com/atom63/atom63-design-system/pull/842) [`ae79fc6`](https://github.com/atom63/atom63-design-system/commit/ae79fc62cc550ac8932209f1b132f5043cbb290d) Thanks [@atom63](https://github.com/atom63)! - Message parts beyond text. A message now holds reasoning, tool calls, sources, files and data parts in
  the order they streamed, from new transport events (`reasoning-delta`, `tool-input-*`,
  `tool-approval-request`, `tool-output-*`, `source`, `file`, `data`). Tool calls that ask for approval
  wait for `runtime.respondToApproval()`, and the last answer continues the same assistant message.
  `send` takes `files`. Transport messages carry `parts` next to `content`. A run that ends with only a
  tool call or reasoning now completes instead of failing as empty. `applyPartEvent`,
  `getPendingApprovals` and `hasContent` are exported for hosts and tests.

## 0.3.0-beta.2

### Patch Changes

- [#565](https://github.com/atom63/atom63-design-system/pull/565) [`0e34dbb`](https://github.com/atom63/atom63-design-system/commit/0e34dbbe13ce3ae285d25252584ffb39a066e568) Thanks [@atom63](https://github.com/atom63)! - Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.

## 0.3.0-beta.1

### Patch Changes

- [#73](https://github.com/atom63/atom63-design-system/pull/73) [`a7e77ba`](https://github.com/atom63/atom63-design-system/commit/a7e77ba75a5600d434aa2b2d7a77208ae7100dba) Thanks [@atom63](https://github.com/atom63)! - Add `@atom63/agent` to the design system: the headless agent runtime (`createAgentRuntime`, `createAgentStore`, `getMessageText`, `AgentTransportError` and the message, transport and state types) and the React hooks `useOwnedAgentRuntime` and `useAgentChromeController` with `DEFAULT_AGENT_CHROME_LABELS`, moved from atom63-vite with their names and signatures unchanged. `@atom63/agent` is the runtime and imports no React; the hooks are at `@atom63/agent/react`, and React is an optional peer needed only there. The package has no UI: styling the chat and rendering markdown are left to the host.
