import {
  themes,
  toggleContract,
  toggleGroupContract,
  type ToggleGroupVariant,
} from '@atom63/ui-foundation'
import { ToggleGroup, ToggleGroupItem, ToggleGroupSeparator, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { CircleDot } from 'lucide-react'
import { type ReactNode, useState } from 'react'

function Demo({
  multiple = false,
  orientation,
  size,
  tone,
  variant,
}: {
  multiple?: boolean
  orientation?: 'horizontal' | 'vertical'
  size?: (typeof toggleContract.sizes)[number]
  tone?: (typeof toggleContract.tones)[number]
  variant?: ToggleGroupVariant
}) {
  const [value, setValue] = useState<string[]>(['left'])
  return (
    <ToggleGroup
      multiple={multiple}
      onValueChange={setValue}
      orientation={orientation}
      size={size}
      tone={tone}
      value={value}
      variant={variant}
    >
      <ToggleGroupItem value="left">Left</ToggleGroupItem>
      <ToggleGroupItem value="center">Center</ToggleGroupItem>
      <ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
  )
}

const meta = {
  title: 'UI React/ToggleGroup',
  component: ToggleGroup,
  argTypes: {
    size: { control: 'inline-radio', options: toggleContract.sizes },
    tone: { control: 'inline-radio', options: toggleContract.tones },
    multiple: { control: 'boolean' },
  },
  args: { multiple: false, size: 'md', tone: 'neutral' },
} satisfies Meta<typeof ToggleGroup>

export default meta
type Story = StoryObj<typeof meta>

function PreviewCard({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div
      style={{
        background: 'var(--a63-surface-panel)',
        border: '1px solid var(--a63-border-subtle)',
        borderRadius: 'var(--radius-lg)',
        color: 'var(--a63-text-primary)',
        display: 'grid',
        gap: '0.75rem',
        padding: '1rem',
      }}
    >
      <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>{label}</span>
      {children}
    </div>
  )
}

export const Playground: Story = {
  render: ({ multiple, orientation, size, tone, variant }) => (
    <Demo multiple={multiple} orientation={orientation} size={size} tone={tone} variant={variant} />
  ),
}

/* Several values on at once: text styles, two of them set. */
export const Multiple: Story = {
  render: () => {
    const [value, setValue] = useState<string[]>(['bold', 'italic'])
    return (
      <ToggleGroup multiple onValueChange={setValue} value={value}>
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
        <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
      </ToggleGroup>
    )
  },
}

/* Figma A63-System 432:1335 — joined gel cells, pressed-in selection. */
export const IconBar: Story = {
  render: () => {
    const [neutral, setNeutral] = useState<string[]>(['a'])
    const [accent, setAccent] = useState<string[]>(['a'])
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
        <ToggleGroup onValueChange={setNeutral} value={neutral}>
          <ToggleGroupItem aria-label="One" value="a">
            <CircleDot aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem aria-label="Two" value="b">
            <CircleDot aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem aria-label="Three" disabled value="c">
            <CircleDot aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem aria-label="Four" value="d">
            <CircleDot aria-hidden />
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup onValueChange={setAccent} tone="accent" value={accent}>
          <ToggleGroupItem aria-label="One" value="a">
            <CircleDot aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem aria-label="Two" value="b">
            <CircleDot aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem aria-label="Three" disabled value="c">
            <CircleDot aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem aria-label="Four" value="d">
            <CircleDot aria-hidden />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    )
  },
}

export const WithSeparator: Story = {
  render: () => {
    const [value, setValue] = useState<string[]>(['bold'])
    return (
      <ToggleGroup multiple onValueChange={setValue} value={value}>
        <ToggleGroupItem value="bold">B</ToggleGroupItem>
        <ToggleGroupItem value="italic">I</ToggleGroupItem>
        <ToggleGroupItem value="underline">U</ToggleGroupItem>
        <ToggleGroupSeparator />
        <ToggleGroupItem value="left">L</ToggleGroupItem>
        <ToggleGroupItem value="center">C</ToggleGroupItem>
      </ToggleGroup>
    )
  },
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
      {toggleContract.sizes.map(size => (
        <Demo key={size} size={size} />
      ))}
    </div>
  ),
}

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
      <Demo tone="neutral" />
      <Demo tone="accent" />
    </div>
  ),
}

/* Pills: separate capsules with a gap, for a filter row. */
function PillsDemo({ tone }: { tone?: (typeof toggleContract.tones)[number] }) {
  const [value, setValue] = useState<string[]>(['playlists'])
  return (
    <ToggleGroup
      aria-label="Filter the library"
      onValueChange={setValue}
      size="sm"
      tone={tone}
      value={value}
      variant="pills"
    >
      <ToggleGroupItem value="playlists">Playlists</ToggleGroupItem>
      <ToggleGroupItem value="artists">Artists</ToggleGroupItem>
      <ToggleGroupItem value="albums">Albums</ToggleGroupItem>
      <ToggleGroupItem value="podcasts">Podcasts</ToggleGroupItem>
    </ToggleGroup>
  )
}

export const Pills: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <PillsDemo tone="neutral" />
      <PillsDemo tone="accent" />
    </div>
  ),
  /* A pill is drawn by its fill alone: no visible border at rest. */
  play: ({ canvasElement }) => {
    const pill = canvasElement.querySelector<HTMLElement>('.a63-Toggle:not([data-pressed])')
    if (!pill) throw new Error('Expected an unpressed pill')
    const style = getComputedStyle(pill)
    if (style.borderTopColor !== 'rgba(0, 0, 0, 0)') {
      throw new Error(`Expected no visible pill border, got ${style.borderTopColor}`)
    }
  },
}

/* Ghost: quiet toolbar filters. The items are plain text; only the selected one
   gets the soft selection fill (an inbox's All / Read / Unread). */
function GhostDemo({ tone }: { tone?: (typeof toggleContract.tones)[number] }) {
  const [value, setValue] = useState<string[]>(['all'])
  return (
    <ToggleGroup
      aria-label={`Filter messages (${tone ?? 'neutral'})`}
      onValueChange={setValue}
      size="sm"
      tone={tone}
      value={value}
      variant="ghost"
    >
      <ToggleGroupItem value="all">All</ToggleGroupItem>
      <ToggleGroupItem value="read">Read</ToggleGroupItem>
      <ToggleGroupItem value="unread">Unread</ToggleGroupItem>
      <ToggleGroupItem value="file">Has file</ToggleGroupItem>
    </ToggleGroup>
  )
}

export const Ghost: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <GhostDemo tone="neutral" />
      <GhostDemo tone="accent" />
    </div>
  ),
  /* Unselected items are plain text; the selected one has a fill and no shadow. */
  play: ({ canvasElement }) => {
    const rest = canvasElement.querySelector<HTMLElement>('.a63-Toggle:not([data-pressed])')
    const selected = canvasElement.querySelector<HTMLElement>('.a63-Toggle[data-pressed]')
    if (!rest || !selected) throw new Error('Expected a selected and an unselected item')
    const restStyle = getComputedStyle(rest)
    if (restStyle.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      throw new Error(`Expected no fill at rest, got ${restStyle.backgroundColor}`)
    }
    const selectedStyle = getComputedStyle(selected)
    if (selectedStyle.backgroundColor === 'rgba(0, 0, 0, 0)') {
      throw new Error('Expected a soft fill on the selected item')
    }
    if (selectedStyle.boxShadow !== 'none') {
      throw new Error(`Expected no shadow on the selected item, got ${selectedStyle.boxShadow}`)
    }
  },
}

/* Captured with forced colors on (Windows High Contrast): the pressed cell of
   every variant takes the system selection colours. */
export const ForcedColors: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <Demo tone="neutral" />
      <PillsDemo tone="neutral" />
      <GhostDemo tone="neutral" />
    </div>
  ),
}

export const Vertical: Story = { render: () => <Demo orientation="vertical" /> }

export const Disabled: Story = {
  render: () => (
    <ToggleGroup disabled value={['center']}>
      <ToggleGroupItem value="left">Left</ToggleGroupItem>
      <ToggleGroupItem value="center">Center</ToggleGroupItem>
      <ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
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
                alignItems: 'center',
                background: 'var(--a63-surface-panel)',
                borderRadius: 'var(--radius-lg)',
                color: 'var(--a63-text-primary)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                padding: '0.75rem',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)', width: 96 }}>
                {theme} / {mode}
              </span>
              <Demo />
              <Demo tone="accent" />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

export const Endpoints: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))',
      }}
    >
      <UIProvider designLanguage="web" input="pointer">
        <PreviewCard label="web / pointer">
          <Demo />
        </PreviewCard>
      </UIProvider>
      <UIProvider designLanguage="ios" input="touch">
        <PreviewCard label="ios / touch">
          <Demo />
        </PreviewCard>
      </UIProvider>
      <UIProvider density="compact" designLanguage="web" input="pointer">
        <PreviewCard label="extension / compact">
          <Demo />
        </PreviewCard>
      </UIProvider>
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(toggleGroupContract, null, 2)}
    </pre>
  ),
}
