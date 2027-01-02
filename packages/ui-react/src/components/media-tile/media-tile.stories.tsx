import { mediaTileContract, themes } from '@atom63/ui-foundation'
import { Button, MediaTile, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Eye } from 'lucide-react'
import { useState } from 'react'

/* Story pictures are drawn from the category palette, as content with its own colours is. */
function Swatch({ cover = false, hue }: { cover?: boolean; hue: string }) {
  return (
    <svg aria-hidden preserveAspectRatio={cover ? 'xMidYMid slice' : undefined} viewBox="0 0 40 40">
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
    size: { control: 'inline-radio', options: mediaTileContract.sizes },
    variant: { control: 'inline-radio', options: mediaTileContract.variants },
  },
  args: { label: 'Forest', media: <Swatch hue="green" />, size: 'md', variant: 'default' },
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
          maxInlineSize: '100%',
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

/** A gallery: `variant="plain"` stands each title under its picture, with no fill around them. */
export const Plain: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--a63-spacing-group)',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        inlineSize: '22rem',
        maxInlineSize: '100%',
      }}
    >
      <MediaTile
        aspectRatio="4 / 5"
        description="12 pictures"
        label="Morning walks along the river"
        labelLines={2}
        media={<Swatch cover hue="green" />}
        variant="plain"
      />
      <MediaTile
        aspectRatio="4 / 5"
        defaultPressed
        description="Chosen"
        label="Light"
        labelLines={2}
        media={<Swatch cover hue="amber" />}
        variant="plain"
      />
    </div>
  ),
}

/** Action tiles: `onActivate` makes each tile a plain button that applies a swatch, with no chosen state. */
export const ActionTiles: Story = {
  render: () => {
    const [applied, setApplied] = useState('None yet')
    return (
      <div style={{ display: 'grid', gap: 8, inlineSize: '22rem', maxInlineSize: '100%' }}>
        <div
          style={{
            display: 'grid',
            gap: 8,
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          }}
        >
          {presets.map(preset => (
            <MediaTile
              key={preset.id}
              label={preset.label}
              media={<Swatch hue={preset.hue} />}
              onActivate={() => setApplied(preset.label)}
              size="sm"
            />
          ))}
        </div>
        <p aria-live="polite" style={{ color: 'var(--a63-text-secondary)', fontSize: 13 }}>
          Applied: {applied}
        </p>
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
          maxInlineSize: '100%',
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

/**
 * Picking several pictures from a grid: an on-media check at the corner of each
 * picture, a corner badge, and a muted tile that was set aside. The check holds
 * on light and dark pictures alike.
 */
export const PickPictures: Story = {
  render: () => {
    const takes = [
      { id: 'take-1', hue: 'neutral', length: '0:12' },
      { id: 'take-2', hue: 'slate', length: '0:09' },
      { id: 'take-3', hue: 'amber', length: '0:15' },
      { id: 'take-4', hue: 'sky', length: '0:11' },
    ]
    const [picked, setPicked] = useState<string[]>(['take-1', 'take-3'])
    return (
      <div
        style={{
          display: 'grid',
          gap: 8,
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          inlineSize: '100%',
          maxInlineSize: '28rem',
        }}
      >
        {takes.map(take => (
          <MediaTile
            aspectRatio="3 / 4"
            corner={
              <span
                style={{
                  background: 'var(--a63-on-media-surface)',
                  borderRadius: 'var(--radius-sm)',
                  fontVariantNumeric: 'tabular-nums',
                  paddingInline: 4,
                }}
              >
                {take.length}
              </span>
            }
            indicator="check"
            key={take.id}
            label={take.id}
            media={<Swatch hue={take.hue} />}
            muted={take.id === 'take-4'}
            onPressedChange={pressed =>
              setPicked(current =>
                pressed ? [...current, take.id] : current.filter(item => item !== take.id)
              )
            }
            pressed={picked.includes(take.id)}
          />
        ))}
      </div>
    )
  },
}

/**
 * Pictures only, for a dense contact sheet on a phone: `caption="hidden"` leaves the picture edge
 * to edge and keeps the label as the tile's name. Tap to pick; the corner opens the picture; the
 * one set aside is muted.
 */
function PictureSheet() {
  const frames = ['amber', 'sky', 'rose', 'emerald', 'violet', 'orange', 'teal', 'pink', 'slate']
  const [picked, setPicked] = useState<string[]>(['amber', 'violet'])
  const [viewed, setViewed] = useState('')
  return (
    <div style={{ display: 'grid', gap: 12, inlineSize: '100%', maxInlineSize: 390 }}>
      <div
        style={{
          display: 'grid',
          gap: 'var(--a63-spacing-tight)',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        }}
      >
        {frames.map((hue, index) => (
          <MediaTile
            aspectRatio="3 / 4"
            caption="hidden"
            corner={
              <Button
                aria-label={`View frame ${index + 1}`}
                onClick={() => setViewed(`Frame ${index + 1}`)}
                shape="round"
                size="icon-xs"
                variant="overlay"
              >
                <Eye aria-hidden />
              </Button>
            }
            indicator="check"
            key={hue}
            label={`Frame ${index + 1}`}
            media={<Swatch cover hue={hue} />}
            muted={hue === 'rose'}
            onPressedChange={pressed =>
              setPicked(current =>
                pressed ? [...current, hue] : current.filter(item => item !== hue)
              )
            }
            pressed={picked.includes(hue)}
          />
        ))}
      </div>
      <p aria-live="polite" style={{ color: 'var(--a63-text-secondary)', fontSize: 13 }}>
        {picked.length} picked{viewed ? `, viewing ${viewed}` : ''}
      </p>
    </div>
  )
}

export const PicturesOnlyPhone: Story = {
  globals: { viewport: { value: 'a63-phone' } },
  render: () => <PictureSheet />,
}

/**
 * Long titles in two columns on a phone: `labelLines={2}` shows more of each before the ellipsis.
 * Pictures and actions stay level across a row whatever the length of its labels.
 */
export const LongLabels: Story = {
  render: () => {
    const posts = [
      { hue: 'amber', label: 'Everything we changed in the reading page this month, and why' },
      { hue: 'sky', label: 'Field notes' },
      { hue: 'violet', label: 'Colour that holds on any picture' },
      { hue: 'emerald', label: 'Three weeks with one typeface and what it taught us about rhythm' },
    ]
    return (
      <div
        style={{
          display: 'grid',
          gap: 'var(--a63-spacing-item)',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          inlineSize: '100%',
          maxInlineSize: 358,
        }}
      >
        {posts.map(({ hue, label }) => (
          <MediaTile
            actions={
              <Button aria-label={`View ${label}`} size="icon-xs" tone="muted" variant="ghost">
                <Eye aria-hidden />
              </Button>
            }
            aspectRatio="4 / 3"
            description="12 May"
            key={label}
            label={label}
            labelLines={2}
            media={<Swatch cover hue={hue} />}
          />
        ))}
      </div>
    )
  },
}

/** The accent tone, for a view where the selection is one of its accent cues. */
export const AccentTone: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(2, minmax(0, 8rem))' }}>
      <MediaTile defaultPressed indicator="check" label="Neutral" media={<Swatch hue="green" />} />
      <MediaTile
        defaultPressed
        indicator="check"
        label="Accent"
        media={<Swatch hue="green" />}
        tone="accent"
      />
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'end' }}>
      {mediaTileContract.sizes.map(size => (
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
      <MediaTile label="Muted" media={<Swatch hue="red" />} muted />
      <MediaTile indicator="check" label="Check" media={<Swatch hue="sky" />} />
      <MediaTile defaultPressed indicator="check" label="Checked" media={<Swatch hue="sky" />} />
    </div>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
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
