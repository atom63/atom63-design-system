import { mediaTileSizes, themes } from '@atom63/ui-foundation'
import { Button, MediaTile, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Eye } from 'lucide-react'
import { useState } from 'react'

/* Story pictures are drawn from the category palette, as content with its own colours is. */
function Swatch({ hue }: { hue: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40">
      <rect fill={`var(--a63-category-${hue}-subtle)`} height="40" width="40" />
      <circle cx="20" cy="20" fill={`var(--a63-category-${hue})`} r="11" />
    </svg>
  )
}

const presets = [
  { id: 'forest', label: 'Forest', hue: 'green' },
  { id: 'light', label: 'Light', hue: 'amber' },
  { id: 'rain', label: 'Rain', hue: 'blue' },
  { id: 'and', label: 'And', hue: 'red' },
]

const meta = {
  title: 'UI React/MediaTile',
  component: MediaTile,
  argTypes: {
    size: { control: 'inline-radio', options: mediaTileSizes },
  },
  args: { label: 'Forest', media: <Swatch hue="green" />, size: 'md' },
} satisfies Meta<typeof MediaTile>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: args => (
    <div style={{ inlineSize: '10rem' }}>
      <MediaTile {...args} />
    </div>
  ),
}

/** Presets: one chosen at a time. */
export const Presets: Story = {
  render: () => {
    const [chosen, setChosen] = useState('forest')
    return (
      <div
        style={{
          display: 'grid',
          gap: 8,
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          inlineSize: '22rem',
        }}
      >
        {presets.map(preset => (
          <MediaTile
            key={preset.id}
            label={preset.label}
            media={<Swatch hue={preset.hue} />}
            onPressedChange={() => setChosen(preset.id)}
            pressed={chosen === preset.id}
            size="sm"
          />
        ))}
      </div>
    )
  },
}

/** A contact sheet: portrait pictures, a second line and an action beside the caption. */
export const ContactSheet: Story = {
  render: () => {
    const [saved, setSaved] = useState<string[]>(['28177'])
    return (
      <div
        style={{
          display: 'grid',
          gap: 8,
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          inlineSize: '24rem',
        }}
      >
        {['28176', '28177', '28178'].map((seed, index) => (
          <MediaTile
            actions={
              <Button aria-label={`View ${seed}`} size="icon-xs" tone="muted" variant="ghost">
                <Eye aria-hidden />
              </Button>
            }
            aspectRatio="3 / 4"
            description={saved.includes(seed) ? 'Saved' : 'Not saved'}
            key={seed}
            label={seed}
            media={<Swatch hue={presets[index].hue} />}
            onPressedChange={pressed =>
              setSaved(current =>
                pressed ? [...current, seed] : current.filter(item => item !== seed)
              )
            }
            pressed={saved.includes(seed)}
          />
        ))}
      </div>
    )
  },
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'end' }}>
      {mediaTileSizes.map(size => (
        <div key={size} style={{ inlineSize: size === 'sm' ? '6rem' : '9rem' }}>
          <MediaTile label={`Forest ${size}`} media={<Swatch hue="green" />} size={size} />
        </div>
      ))}
    </div>
  ),
}

export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(3, minmax(0, 8rem))' }}>
      <MediaTile label="Rest" media={<Swatch hue="green" />} />
      <MediaTile defaultPressed label="Pressed" media={<Swatch hue="amber" />} />
      <MediaTile disabled label="Disabled" media={<Swatch hue="blue" />} />
    </div>
  ),
}

export const Themes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div
              style={{
                background: 'var(--a63-surface-page)',
                display: 'flex',
                gap: 8,
                padding: '0.75rem',
              }}
            >
              <div style={{ inlineSize: '8rem' }}>
                <MediaTile label={`${theme} / ${mode}`} media={<Swatch hue="green" />} />
              </div>
              <div style={{ inlineSize: '8rem' }}>
                <MediaTile defaultPressed label="Pressed" media={<Swatch hue="amber" />} />
              </div>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
