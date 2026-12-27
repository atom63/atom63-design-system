import { ChatMessage, ChatSource, ChatSources } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { BookOpen } from 'lucide-react'

import { ThemeMatrix } from '../story-probes'

const meta = {
  title: 'UI React/ChatSources',
  component: ChatSources,
  args: { defaultOpen: true, label: 'Used 4 sources' },
  decorators: [
    Story => (
      <div style={{ maxWidth: 520 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatSources>

export default meta
type Story = StoryObj<typeof meta>

const sources = (
  <>
    <ChatSource href="https://system.atom63.io/docs/tokens" title="Tokens: the four axes" />
    <ChatSource
      href="https://www.w3.org/TR/css-color-5/#color-mix"
      title="CSS Color 5: color-mix()"
    />
    <ChatSource
      href="https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch"
      title="oklch() on MDN"
    />
    <ChatSource description="PDF, 12 pages" title="Brand colour study, March" />
  </>
)

export const Playground: Story = {
  render: args => <ChatSources {...args}>{sources}</ChatSources>,
}

/* Closed under the answer; the reader opens it to check a claim. */
export const UnderAnswer: Story = {
  render: () => (
    <ChatMessage from="assistant">
      <p>
        Mixing in oklch keeps the lightness steps even, so a 20% tint of a brand colour reads as
        light in every hue.
      </p>
      <ChatSources icon={<BookOpen />} label="Used 4 sources">
        {sources}
      </ChatSources>
    </ChatMessage>
  ),
}

/* One source has nothing to fold: it shows by itself, on one line. */
export const Single: Story = {
  render: () => (
    <ChatMessage from="assistant">
      <p>Answer the press at once, even when the work takes longer.</p>
      <ChatSources label="Used 1 source">
        <ChatSource href="https://system.atom63.io/docs/motion" title="Motion" />
      </ChatSources>
    </ChatMessage>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <ChatSources defaultOpen label="مصدران">
        <ChatSource href="https://example.com/a" title="دليل الألوان" />
        <ChatSource description="PDF" title="تقرير الربع الثالث" />
      </ChatSources>
    </div>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <ThemeMatrix>
      <ChatSources defaultOpen label="Used 4 sources">
        {sources}
      </ChatSources>
    </ThemeMatrix>
  ),
}
