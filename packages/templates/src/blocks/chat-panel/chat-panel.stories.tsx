import { AgentTransportError, createAgentRuntime, getMessageText } from '@atom63/agent'
import type { AgentTransport } from '@atom63/agent'
import { useOwnedAgentRuntime } from '@atom63/agent/react'
import { Button, ChatStatus } from '@atom63/ui-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Gauge } from 'lucide-react'
import { useSyncExternalStore } from 'react'

import {
  pageParameters,
  phoneGlobals,
  tabletGlobals,
  ThemeMatrix,
  themeMatrixParameters,
  wideGlobals,
} from '../../story-matrix'
import { ChatPanel, type ChatPanelMessage } from './chat-panel'

const meta = {
  title: 'Templates/Blocks/Chat panel',
  component: ChatPanel,
  parameters: pageParameters,
} satisfies Meta<typeof ChatPanel>

export default meta

type Story = StoryObj<typeof meta>

const messages: readonly ChatPanelMessage[] = [
  { from: 'user', id: 'm1', text: 'Why did my spending go up this month?' },
  {
    from: 'assistant',
    id: 'm2',
    steps: [
      { label: 'Searched October transactions', status: 'complete' },
      { label: 'Compared with September', status: 'complete' },
    ],
    text: 'You spent 18% more than in September. Most of it is restaurants (212 across three weekend dinners) and one train ticket on the 14th.',
  },
  { from: 'user', id: 'm3', text: 'Set a restaurant budget of 300 for November.' },
]

const noop = () => {}

const args = {
  messages,
  onClose: noop,
  onFeedback: noop,
  onNewChat: noop,
  onSend: noop,
  onStop: noop,
  suggestions: ['Summarise my month', 'Find subscriptions', 'Plan a budget'],
}

/* The layout places the panel; here it sits beside a stand-in for the product. */
const beside = (children: React.ReactNode) => (
  <div className="bg-background text-foreground flex h-[40rem]">
    <main className="text-muted-foreground flex-1 p-6 text-sm">Product content</main>
    <div className="border-border w-full max-w-sm border-s">{children}</div>
  </div>
)

export const Desktop: Story = { args, render: props => beside(<ChatPanel {...props} />) }

export const Tablet: Story = {
  args,
  globals: tabletGlobals,
  render: props => beside(<ChatPanel {...props} />),
}

export const Wide: Story = {
  args,
  globals: wideGlobals,
  render: props => beside(<ChatPanel {...props} />),
}

export const Phone: Story = {
  args,
  globals: phoneGlobals,
  render: props => (
    <div className="h-[44rem]">
      <ChatPanel {...props} />
    </div>
  ),
}

/* One type step down throughout, for a panel in a dense tool. */
export const Compact: Story = {
  args: { ...args, size: 'sm' },
  render: props => beside(<ChatPanel {...props} />),
}

/* No messages yet: the start screen with a greeting and suggestion chips. */
export const StartScreen: Story = {
  args: { ...args, messages: [] },
  render: props => beside(<ChatPanel {...props} />),
}

/* A reply in progress: the running step is open, the dots hold the reply's
   place, and send is a stop button. */
export const Streaming: Story = {
  args: {
    ...args,
    messages: [
      ...messages,
      {
        from: 'assistant',
        id: 'm4',
        steps: [{ label: 'Creating the budget', status: 'running' }],
        streaming: true,
        text: '',
      },
    ],
    status: 'streaming',
  },
  render: props => beside(<ChatPanel {...props} />),
}

/* The same moment for a host that knows what the assistant is doing: the line says it, in place
   of the dots. No start time here, so the baseline holds still. */
export const Activity: Story = {
  args: {
    ...args,
    messages: [
      ...messages,
      {
        activity: 'Checking the November budget',
        from: 'assistant',
        id: 'm4',
        streaming: true,
        text: '',
      },
    ],
    status: 'streaming',
  },
  render: props => beside(<ChatPanel {...props} />),
}

/* A small gradient picture as a data URL, so the stories need no network. */
const chart =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#e8eefc"/><path d="M4 32 14 22l8 6 14-16" fill="none" stroke="#4f7cf0" stroke-width="3"/></svg>'
  )

/* A transcript in @atom63/agent's parts: a file from the person; thinking,
   tool calls, an answered approval and sources in the reply; then a second
   reply waiting for the person's say. */
const agentMessages: readonly ChatPanelMessage[] = [
  {
    from: 'user',
    id: 'a1',
    parts: [
      { filename: 'october.png', mediaType: 'image/png', type: 'file', url: chart },
      { text: 'Why did my spending go up this month?', type: 'text' },
    ],
    text: 'Why did my spending go up this month?',
  },
  {
    from: 'assistant',
    id: 'a2',
    parts: [
      {
        state: 'done',
        text: 'Compare October with September by category, then look for one-off purchases.',
        type: 'reasoning',
      },
      {
        input: { month: '2026-10' },
        output: { count: 48 },
        state: 'output-available',
        toolCallId: 't1',
        toolName: 'searchTransactions',
        type: 'tool',
      },
      {
        input: {},
        output: {},
        state: 'output-available',
        toolCallId: 't2',
        toolName: 'compareMonths',
        type: 'tool',
      },
      {
        text: 'You spent 18% more than in September: 212 on restaurants across three weekend dinners, and one train ticket on the 14th.',
        type: 'text',
      },
      {
        sourceId: 's1',
        title: 'October statement',
        type: 'source',
        url: 'https://bank.example.com/statements/2026-10',
      },
      {
        filename: 'budget-2026.pdf',
        mediaType: 'application/pdf',
        sourceId: 's2',
        title: 'Budget 2026',
        type: 'source',
      },
    ],
    text: 'You spent 18% more than in September: 212 on restaurants across three weekend dinners, and one train ticket on the 14th.',
  },
  { from: 'user', id: 'a3', text: 'Set a restaurant budget of 300 for November.' },
  {
    from: 'assistant',
    id: 'a4',
    parts: [
      {
        approval: { id: 'ap1' },
        input: { amount: 300, category: 'restaurants', month: '2026-11' },
        state: 'approval-requested',
        toolCallId: 't3',
        toolName: 'createBudget',
        type: 'tool',
      },
    ],
    text: '',
  },
]

const toolLabels: Record<string, string> = {
  compareMonths: 'Compared with September',
  createBudget: 'Create a 300 restaurant budget for November',
  searchTransactions: 'Searched October transactions',
}

const agentArgs = {
  ...args,
  messages: agentMessages,
  onApproval: noop,
  toolDetail: (part: { toolName: string }) =>
    part.toolName === 'createBudget' ? 'You get a warning at 240 and at 300.' : undefined,
  toolLabel: (part: { toolName: string }) => toolLabels[part.toolName] ?? part.toolName,
}

/* Every agent part: a file, thinking and tools, sources, and an approval
   waiting for the person. */
export const AgentParts: Story = {
  args: agentArgs,
  render: props => beside(<ChatPanel {...props} />),
}

export const AgentPartsPhone: Story = {
  args: agentArgs,
  globals: phoneGlobals,
  render: props => (
    <div className="h-[44rem]">
      <ChatPanel {...props} />
    </div>
  ),
}

export const AgentPartsThemes: Story = {
  args: agentArgs,
  parameters: themeMatrixParameters,
  render: props => (
    <ThemeMatrix>
      <div className="border-border h-[48rem] max-w-sm border">
        <ChatPanel {...props} />
      </div>
    </ThemeMatrix>
  ),
}

export const Themes: Story = {
  args,
  parameters: themeMatrixParameters,
  render: props => (
    <ThemeMatrix>
      <div className="border-border h-[32rem] max-w-sm border">
        <ChatPanel {...props} />
      </div>
    </ThemeMatrix>
  ),
}

/* Two replies that ended early: one the person stopped, and the last one, which failed and can be
   asked again; over the composer, the limit that stands in the way of the next message. */
export const EndedEarly: Story = {
  args: {
    ...args,
    messages: [
      { from: 'user', id: 'e1', text: 'Plan a budget for the rest of the year.' },
      {
        from: 'assistant',
        id: 'e2',
        stopped: true,
        text: 'Start with the fixed costs: rent, insurance and',
      },
      { from: 'user', id: 'e3', text: 'Only for November.' },
      { error: 'The connection dropped', from: 'assistant', id: 'e4', text: '' },
    ],
    notice: (
      <ChatStatus
        action={
          <Button size="sm" variant="outline">
            Upgrade
          </Button>
        }
        icon={<Gauge />}
        status="blocked"
      >
        Daily limit used, resets at 9:00
      </ChatStatus>
    ),
    onRetry: noop,
  },
  render: props => beside(<ChatPanel {...props} />),
}

const pause = () => new Promise(resolve => setTimeout(resolve, 60))

/* A fake transport that streams a canned reply word by word. Type "fail" to
   see a failed run, or "budget" to see thinking, a tool call that asks for
   approval, and the run that continues once you answer. */
const cannedTransport: AgentTransport = {
  async *stream(request) {
    const last = request.messages.at(-1)
    const { runId } = request
    yield { runId, type: 'response-start' }
    if (request.continuesMessageId) {
      const tool = last?.parts.find(part => part.type === 'tool')
      const approved = tool?.type === 'tool' && tool.approval?.approved === true
      if (tool?.type === 'tool') {
        await pause()
        yield approved
          ? {
              output: { ok: true },
              runId,
              toolCallId: tool.toolCallId,
              type: 'tool-output-available',
            }
          : { runId, toolCallId: tool.toolCallId, type: 'tool-output-denied' }
      }
      yield {
        delta: approved
          ? 'Done: November has a 300 restaurant budget.'
          : 'Okay, I left your budgets alone.',
        runId,
        type: 'text-delta',
      }
      yield { runId, type: 'finish' }
      return
    }
    if (last?.content.toLowerCase().includes('budget')) {
      for (const word of 'The person wants a monthly cap on one category.'.split(/(?<= )/)) {
        await pause()
        yield { delta: word, runId, type: 'reasoning-delta' }
      }
      yield { runId, type: 'reasoning-end' }
      const input = { amount: 300, category: 'restaurants' }
      yield {
        input,
        runId,
        toolCallId: 'budget-1',
        toolName: 'createBudget',
        type: 'tool-input-available',
      }
      yield {
        approvalId: 'approve-budget-1',
        runId,
        toolCallId: 'budget-1',
        type: 'tool-approval-request',
      }
      yield { runId, type: 'finish' }
      return
    }
    if (last?.content.toLowerCase().includes('fail')) {
      throw new AgentTransportError({
        code: 'network',
        message: 'The demo transport failed on purpose.',
        retryable: true,
      })
    }
    for (const word of 'This reply streams from a fake transport, one word at a time.'.split(
      /(?<= )/
    )) {
      await new Promise(resolve => setTimeout(resolve, 60))
      yield { delta: word, runId: request.runId, type: 'text-delta' }
    }
    yield { runId: request.runId, type: 'finish' }
  },
}

/*
 * The panel driven by @atom63/agent. The block does not import the runtime;
 * this host maps the runtime's state onto the panel's props: each message to
 * { id, from, parts, text, streaming, stopped, error }, and the runtime status to the composer's.
 */
function AgentChatPanel() {
  const runtime = useOwnedAgentRuntime(() =>
    createAgentRuntime({ getSystemPrompt: () => 'You are a demo.', transport: cannedTransport })
  )
  const state = useSyncExternalStore(runtime.subscribe, runtime.getState)
  const panelMessages = state.messages.flatMap(message =>
    message.role === 'system'
      ? []
      : [
          {
            from: message.role,
            id: message.id,
            error: message.error?.message,
            parts: message.parts,
            retryable: message.error?.retryable,
            stopped: message.status === 'stopped',
            streaming: message.status === 'streaming',
            text: getMessageText(message),
          },
        ]
  )
  const status =
    state.status === 'submitted' || state.status === 'streaming' ? state.status : 'idle'
  return (
    <ChatPanel
      messages={panelMessages}
      onApproval={(approvalId, approved) =>
        void runtime.respondToApproval({ approvalId, approved })
      }
      onNewChat={() => runtime.clear()}
      onRetry={id => void runtime.retry(id)}
      onSend={text => void runtime.send({ text })}
      onStop={() => runtime.stop()}
      status={status}
      suggestions={['Say hello', 'Set a budget', 'Make it fail']}
    />
  )
}

export const WithAgentRuntime: Story = {
  args,
  render: () => beside(<AgentChatPanel />),
}
