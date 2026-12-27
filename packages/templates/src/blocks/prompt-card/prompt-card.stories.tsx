import { Toaster, UIProvider } from '@atom63/ui-react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  blockParameters,
  inMain,
  phoneGlobals,
  ThemeMatrix,
  themeMatrixParameters,
} from '../../story-matrix'
import { PromptCard } from './prompt-card'

const meta = {
  title: 'Templates/Blocks/Prompt card',
  component: PromptCard,
  parameters: blockParameters,
  decorators: [
    Story => (
      <>
        <Story />
        <Toaster />
      </>
    ),
    inMain,
  ],
} satisfies Meta<typeof PromptCard>

export default meta

type Story = StoryObj<typeof meta>

const args = {
  headingLevel: 2 as const,
  prompt:
    'Look at the buttons on this page. Each one should react within 100 ms of a press.\n\nList the ones that do not, say why, then fix them. Leave the colours alone.',
  title: 'Check button feedback',
}

export const Desktop: Story = { args }

export const Phone: Story = { args, globals: phoneGlobals }

/* A long title wraps beside the actions, and an unbroken URL stays inside the card. */
export const LongCopyPhone: Story = {
  args: {
    ...args,
    prompt:
      'Read https://billing.example.com/exports/projects-2026-with-a-very-long-unbroken-file-name.csv and total the open invoices.',
    title: 'Total every open invoice for one client',
  },
  globals: phoneGlobals,
  play: ({ canvasElement }) => {
    if (document.documentElement.scrollWidth > window.innerWidth + 1) {
      throw new Error('The prompt card overflows the page horizontally')
    }
    const card = canvasElement.querySelector('[data-slot="card"]')
    const text = canvasElement.querySelector('[data-slot="card-content"] p')
    if (!card || !text) throw new Error('Expected the card and its prompt')
    if (text.scrollWidth > text.clientWidth + 1) throw new Error('The prompt is cut off')
  },
}

export const RightToLeft: Story = {
  args,
  render: () => (
    <UIProvider dir="rtl" lang="ar">
      <PromptCard
        headingLevel={2}
        prompt="انظر إلى الأزرار في هذه الصفحة واذكر ما يتأخر منها في الاستجابة."
        title="افحص استجابة الأزرار"
      />
    </UIProvider>
  ),
}

export const Themes: Story = {
  args,
  parameters: themeMatrixParameters,
  render: props => (
    <ThemeMatrix>
      <PromptCard {...props} />
    </ThemeMatrix>
  ),
}
