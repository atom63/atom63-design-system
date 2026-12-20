import { MDXContentProvider } from '@atom63/mdx'
import { FigureBlock } from '@atom63/mdx/blocks'
import '@atom63/ui-react/styles.css'
import '@atom63/mdx/styles/index.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'

const SRC = 'https://images.unsplash.com/photo-1526779259212-939e64788e3c?w=1200'

const meta = {
  title: 'MDX/Blocks/FigureBlock',
  tags: ['!autodocs'],
  component: FigureBlock,
  parameters: {
    layout: 'padded',
  },
  args: {
    alt: 'A wide desert landscape at dusk',
    src: SRC,
    enableLightbox: false,
  },
  decorators: [
    Story => (
      <div style={{ maxWidth: '48rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FigureBlock>

export default meta

type Story = StoryObj<typeof meta>

export const StringCaption: Story = {
  args: {
    caption: 'Figure 1 — a plain string caption.',
  },
}

export const RichCaptionSlot: Story = {
  render: args => (
    <FigureBlock {...args}>
      <FigureBlock.Caption>
        A caption with <a href="https://unsplash.com">the Unsplash source</a> and <em>emphasis</em>.
      </FigureBlock.Caption>
    </FigureBlock>
  ),
}

export const WithAside: Story = {
  render: args => (
    <FigureBlock {...args}>
      <FigureBlock.Caption>Figure 2 — landscape study.</FigureBlock.Caption>
      <FigureBlock.Aside>Source: Unsplash · shot on 35mm</FigureBlock.Aside>
    </FigureBlock>
  ),
}

/** A picture that opens in the gallery, with keyboard focus on it: the ring and the zoom badge. */
export const OpensInGallery: Story = {
  args: {
    caption: 'Figure 3 — opens in the gallery.',
    enableLightbox: true,
  },
  render: args => (
    <MDXContentProvider>
      <FigureBlock {...args} />
    </MDXContentProvider>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: /in gallery/ })
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
  },
}
