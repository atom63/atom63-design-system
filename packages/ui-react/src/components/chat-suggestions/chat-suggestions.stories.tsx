import { ChatComposer, ChatSuggestions } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { ThemeMatrix } from '../story-probes'

const suggestions = ['Why did I spend more?', 'Summarize my week', 'Plan next month']

const meta = {
  title: 'UI React/ChatSuggestions',
  component: ChatSuggestions,
  args: { disabled: false, onSelect: () => {}, suggestions },
  decorators: [
    Story => (
      <div style={{ maxWidth: '40rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatSuggestions>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/* Above the composer of an empty conversation, an item step apart. */
export const AboveComposer: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 'var(--a63-spacing-item)' }}>
      <ChatSuggestions {...args} />
      <ChatComposer placeholder="Ask about your spending" />
    </div>
  ),
}

/* In a narrow column the pills wrap onto more rows. */
export const Narrow: Story = {
  render: args => (
    <div style={{ maxWidth: '16rem' }}>
      <ChatSuggestions {...args} />
    </div>
  ),
}

export const Disabled: Story = { args: { disabled: true } }

export const Themes: Story = {
  tags: ['no-visual'],
  render: args => (
    <ThemeMatrix>
      <ChatSuggestions {...args} />
    </ThemeMatrix>
  ),
}
