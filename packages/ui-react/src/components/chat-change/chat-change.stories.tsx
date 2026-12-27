import { type ChatChangeStatus, themes } from '@atom63/ui-foundation'
import {
  ChatChange,
  ChatChangeDetail,
  type ChatChangeProps,
  ChatMessage,
  ChatMessageList,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'

const meta = {
  title: 'UI React/ChatChange',
  component: ChatChange,
  args: { title: 'Title from 60 to 110, and 2 more' },
} satisfies Meta<typeof ChatChange>

export default meta
type Story = StoryObj<typeof meta>

/* A poster in small: the title takes the size it has now, or had. */
function Poster({ large }: { large: boolean }): React.ReactElement {
  return (
    <svg aria-hidden viewBox="0 0 36 36">
      <text
        fill="currentColor"
        fontSize={large ? 13 : 7}
        fontWeight="700"
        x="4"
        y={large ? 15 : 10}
      >
        Leap
      </text>
      <text fill="currentColor" fontSize="6" x="4" y="31">
        Mon
      </text>
    </svg>
  )
}

const details = (
  <>
    <ChatChangeDetail from="60" label="Title size" to="110" />
    <ChatChangeDetail from="1.2" label="Line height" to="1.0" />
    <ChatChangeDetail from="Bottom left" label="Subtitle" to="Middle left" />
  </>
)

function Change({
  status: initialStatus = 'applied',
  ...props
}: Omit<ChatChangeProps, 'onRedo' | 'onUndo'>): React.ReactElement {
  const [status, setStatus] = React.useState<ChatChangeStatus>(initialStatus)
  const [comparing, setComparing] = React.useState(false)
  return (
    <ChatChange
      media={<Poster large={status === 'applied' && !comparing} />}
      onCompareChange={setComparing}
      onRedo={() => setStatus('applied')}
      onUndo={() => setStatus('undone')}
      status={status}
      {...props}
    >
      {details}
    </ChatChange>
  )
}

const column: React.CSSProperties = { display: 'grid', gap: 16, maxWidth: 336 }

/* Hold the compare button, or undo and redo. */
export const Playground: Story = {
  render: args => (
    <div style={column}>
      <Change {...args} />
    </div>
  ),
}

/* Folded, unfolded, undone, and with neither a picture nor details. */
export const States: Story = {
  render: args => (
    <div style={column}>
      <Change {...args} />
      <Change {...args} defaultOpen />
      <Change {...args} status="undone" />
      <ChatChange onUndo={() => {}} title="Moved the date under the title" />
    </div>
  ),
}

/* In a side panel's small transcript; a long sentence wraps. */
export const InAReply: Story = {
  render: args => (
    <div style={column}>
      <ChatMessageList aria-label="Conversation" size="sm">
        <ChatMessage from="user">Make the title larger and calm the page down</ChatMessage>
        <ChatMessage from="assistant">
          <div style={{ display: 'grid', gap: 8 }}>
            <span>The title leads now, and the date no longer competes with it.</span>
            <Change {...args} />
            <Change title="Date moved from the top corner to the line under the title" />
          </div>
        </ChatMessage>
      </ChatMessageList>
    </div>
  ),
}

export const Themes: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div
              style={{
                background: 'var(--a63-surface-page)',
                color: 'var(--a63-text-primary)',
                display: 'grid',
                gap: 12,
                padding: 16,
              }}
            >
              <Change {...args} defaultOpen />
              <Change {...args} status="undone" />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
