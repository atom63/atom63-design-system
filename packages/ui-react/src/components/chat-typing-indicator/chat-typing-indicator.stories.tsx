import { ChatMessage, ChatTypingIndicator } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { ThemeMatrix } from '../story-probes'

const meta = {
  title: 'UI React/ChatTypingIndicator',
  component: ChatTypingIndicator,
  args: { label: 'Assistant is typing' },
} satisfies Meta<typeof ChatTypingIndicator>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/* In place of the assistant's message until its first text arrives. An assistant
   message draws no bubble, so this looks exactly like the Playground and holds no
   baseline of its own; ForcedColors captures it. */
export const InMessage: Story = {
  tags: ['no-visual'],
  render: args => (
    <div style={{ maxWidth: 480 }}>
      <ChatMessage from="assistant" streaming>
        <ChatTypingIndicator {...args} />
      </ChatMessage>
    </div>
  ),
}

/* Captured with forced colors on (Windows High Contrast): the dots are drawn in
   the system text colour instead of vanishing with their fill. */
export const ForcedColors: Story = { render: InMessage.render }

export const Themes: Story = {
  tags: ['no-visual'],
  render: args => (
    <ThemeMatrix>
      <ChatTypingIndicator {...args} />
    </ThemeMatrix>
  ),
}
