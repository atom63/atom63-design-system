import {
  Avatar,
  AvatarFallback,
  ChatComposer,
  ChatConversation,
  ChatMessage,
  ChatMessageList,
  ChatSuggestions,
  CopyButton,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Sparkles } from 'lucide-react'
import * as React from 'react'

import { ThemeMatrix } from '../story-probes'

const meta = {
  title: 'UI React/ChatConversation',
  component: ChatConversation,
} satisfies Meta<typeof ChatConversation>

export default meta
type Story = StoryObj<typeof meta>

/* A chat column: the conversation takes the height the column leaves it. */
function Column({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--a63-spacing-item)',
        height: '30rem',
        maxWidth: '100%',
        width: '40rem',
      }}
    >
      {children}
    </div>
  )
}

const assistantAvatar = (
  <Avatar size="sm">
    <AvatarFallback>
      <Sparkles aria-hidden />
    </AvatarFallback>
  </Avatar>
)

const history = [
  ['user', 'What did I spend on groceries this month?'],
  ['assistant', 'You spent 412 on groceries, 9% less than last month.'],
  ['user', 'And restaurants?'],
  ['assistant', 'Restaurants came to 286, mostly from three weekend dinners.'],
  ['user', 'Which week was the most expensive?'],
  [
    'assistant',
    'The second week, at 231. It had the train ticket on the 14th and two of the dinners. The other three weeks stayed between 120 and 160.',
  ],
  ['user', 'Set a restaurant budget of 300 for next month.'],
  [
    'assistant',
    'Done. I will tell you when you reach 240, which is 80% of the budget, and again if you go over.',
  ],
] as const

/* A full chat column: the transcript scrolls, starting at the newest turn, and
   the composer stays under it. Scroll up and the jump-to-latest button rises in
   above the bottom edge; press it to return. */
export const Playground: Story = {
  render: () => (
    <Column>
      <ChatConversation>
        <ChatMessageList aria-label="Conversation">
          {history.map(([from, text]) => (
            <ChatMessage
              actions={
                from === 'assistant' ? (
                  <CopyButton size="icon-xs" value={text} variant="ghost" />
                ) : undefined
              }
              avatar={from === 'assistant' ? assistantAvatar : undefined}
              from={from}
              key={text}
            >
              {text}
            </ChatMessage>
          ))}
        </ChatMessageList>
      </ChatConversation>
      <ChatComposer placeholder="Ask about your spending" />
    </Column>
  ),
}

const reply =
  'Your spending is up 18% on last month. Most of it comes from restaurants and one train ticket. Groceries went down, and your subscriptions stayed the same. If you keep the restaurant budget, next month should land close to the month before.'

/* Send a message, or pick a suggestion, and a canned reply streams in word by
   word. The view follows it while you are at the bottom; scroll up during the
   reply and it stays where you are reading. */
export const Streaming: Story = {
  render: function StreamingStory() {
    const [turns, setTurns] = React.useState<{ from: 'assistant' | 'user'; text: string }[]>([])
    const [streaming, setStreaming] = React.useState(false)
    const timer = React.useRef<ReturnType<typeof setInterval>>(undefined)
    React.useEffect(() => () => clearInterval(timer.current), [])

    const stop = () => {
      clearInterval(timer.current)
      setStreaming(false)
    }

    const send = (text: string) => {
      const words = reply.split(' ')
      let count = 0
      setTurns(previous => [...previous, { from: 'user', text }, { from: 'assistant', text: '' }])
      setStreaming(true)
      timer.current = setInterval(() => {
        count += 1
        setTurns(previous => [
          ...previous.slice(0, -1),
          { from: 'assistant', text: words.slice(0, count).join(' ') },
        ])
        if (count >= words.length) stop()
      }, 80)
    }

    const lastUser = [...turns].reverse().find(turn => turn.from === 'user')?.text

    return (
      <Column>
        <ChatConversation>
          <ChatMessageList aria-label="Conversation">
            {turns.map((turn, index) => (
              <ChatMessage
                from={turn.from}
                key={index}
                streaming={streaming && index === turns.length - 1}
              >
                {turn.text}
              </ChatMessage>
            ))}
          </ChatMessageList>
        </ChatConversation>
        {turns.length === 0 ? (
          <ChatSuggestions
            onSelect={send}
            suggestions={['Why did I spend more?', 'Summarize my week', 'Plan next month']}
          />
        ) : null}
        <ChatComposer
          onStop={stop}
          onSubmit={send}
          recallValue={lastUser}
          status={streaming ? 'streaming' : 'idle'}
        />
      </Column>
    )
  },
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <ThemeMatrix>
      <div style={{ display: 'flex', flexDirection: 'column', height: '14rem' }}>
        <ChatConversation>
          <ChatMessageList aria-label="Conversation">
            {history.slice(0, 4).map(([from, text]) => (
              <ChatMessage from={from} key={text}>
                {text}
              </ChatMessage>
            ))}
          </ChatMessageList>
        </ChatConversation>
      </div>
    </ThemeMatrix>
  ),
}
