# @atom63/agent

A headless chat and agent runtime: a state machine over a streaming transport you provide, with React hooks to own it
and drive the chat around it. It renders nothing, so you bring the UI, or use the chat components in
[`@atom63/ui-react`](https://www.npmjs.com/package/@atom63/ui-react).

```bash
pnpm add @atom63/agent@beta
```

- `@atom63/agent` — `createAgentRuntime`, `createAgentStore`, `getMessageText`,
  `AgentTransportError` and the message, transport and state types. No React.
- `@atom63/agent/page-controls` — `createAgentControls` and `isAgentEvent`: read and operate the design
  system's controls on the page. No React.
- `@atom63/agent/react` — `useOwnedAgentRuntime`, `useAgentChromeController` and
  `DEFAULT_AGENT_CHROME_LABELS`. Needs React 19.

Styling the transcript and rendering markdown are the host's job. See the design system's
[Agent runtime pattern page](https://system.atom63.io/docs/agent) for the state
machine, the transport contract and the hooks.
