import { spotAspects, spotCompositions, spotHues, spotPlates, themes } from '@atom63/ui-foundation'
import { Spot, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Receipt } from 'lucide-react'

const meta = {
  title: 'UI React/Spot',
  component: Spot,
  argTypes: {
    aspect: { control: 'inline-radio', options: spotAspects },
    composition: { control: 'inline-radio', options: spotCompositions },
    plate: { control: 'inline-radio', options: spotPlates },
    hues: { control: 'check', options: spotHues },
  },
  args: { aspect: 'square', composition: 'orbit', plate: 'muted' },
} satisfies Meta<typeof Spot>

export default meta
type Story = StoryObj<typeof meta>

/* A single spot at a card's illustration width. Stories that lay out several
   spots set their own width instead. */
const cardWidth: NonNullable<Story['decorators']> = [
  Story => (
    <div style={{ inlineSize: 280, maxInlineSize: '100%' }}>
      <Story />
    </div>
  ),
]

export const Playground: Story = { decorators: cardWidth }

export const Compositions: Story = {
  decorators: [
    Story => (
      <div style={{ inlineSize: 640, maxInlineSize: '100%' }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(3, 1fr)' }}>
      <Spot composition="orbit" hues={['sky', 'amber', 'violet']} />
      <Spot composition="stack" hues={['green', 'pink', 'blue']} />
      <Spot composition="scatter" hues={['orange', 'teal', 'indigo']} />
    </div>
  ),
}

export const WithMark: Story = {
  decorators: cardWidth,
  render: args => (
    <Spot {...args}>
      <Receipt aria-hidden />
    </Spot>
  ),
}

export const Wide: Story = {
  args: { aspect: 'wide', composition: 'scatter', hues: ['emerald', 'yellow', 'fuchsia'] },
  decorators: [
    Story => (
      <div style={{ inlineSize: 480, maxInlineSize: '100%' }}>
        <Story />
      </div>
    ),
  ],
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        inlineSize: 676,
        maxInlineSize: '100%',
      }}
    >
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div style={{ background: 'var(--a63-surface-page)', padding: '0.75rem' }}>
              <Spot />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
