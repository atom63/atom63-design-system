import { Toaster } from '@atom63/ui-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { screen } from 'storybook/test'

import {
  blockParameters,
  inMain,
  phoneGlobals,
  ThemeMatrix,
  themeMatrixParameters,
} from '../../story-matrix'
import { AskElsewhere } from './ask-elsewhere'

const meta = {
  title: 'Templates/Blocks/Ask elsewhere',
  component: AskElsewhere,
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
} satisfies Meta<typeof AskElsewhere>

export default meta

type Story = StoryObj<typeof meta>

const args = {
  text: 'Look at the buttons on this page & list any that take over 100 ms to react.\nExplain why.',
}

const links = () => screen.findAllByRole<HTMLAnchorElement>('menuitem', { name: /Claude|ChatGPT/ })

export const Desktop: Story = { args }

export const Phone: Story = { args, globals: phoneGlobals }

/* The open menu is portalled to the body, outside the story's landmarks, as in a product. */
const openMenuParameters = {
  a11y: {
    config: {
      rules: [
        { id: 'region', enabled: false },
        { id: 'label-content-name-mismatch', enabled: true },
      ],
    },
  },
}

/* The links carry the whole text, encoded, and open in a new tab. */
export const Open: Story = {
  args,
  parameters: openMenuParameters,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ask elsewhere' }))
    const found = await links()
    if (found.length !== 2) throw new Error('Expected Claude and ChatGPT')
    for (const link of found) {
      if (new URL(link.href).searchParams.get('q') !== args.text) {
        throw new Error(`${link.href} does not carry the text`)
      }
      if (link.target !== '_blank' || !link.rel.includes('noopener')) {
        throw new Error('Expected a new tab with no opener')
      }
    }
  },
}

/* Too long for a link: the text is copied, and the assistant opens without it. */
export const LongText: Story = {
  parameters: openMenuParameters,
  args: { text: 'A long guide to getting paid on time. '.repeat(400) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ask elsewhere' }))
    const found = await links()
    for (const link of found) {
      if (new URL(link.href).search !== '') throw new Error('Expected a link without the text')
      if (!link.textContent?.startsWith('Copy and open')) {
        throw new Error('The item should say that it copies')
      }
    }
  },
}

export const Themes: Story = {
  args,
  parameters: themeMatrixParameters,
  render: props => (
    <ThemeMatrix>
      <AskElsewhere {...props} />
    </ThemeMatrix>
  ),
}
