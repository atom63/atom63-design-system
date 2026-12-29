import { skeletonContract, themes } from '@atom63/ui-foundation'
import { Skeleton, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

const meta = {
  title: 'UI React/Skeleton',
  component: Skeleton,
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: args => <Skeleton {...args} style={{ height: 20, width: 200 }} />,
}

/* Composed into a card placeholder — the muted pulse reads per theme/mode. */
export const CardPlaceholder: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 10, width: 260 }}>
      <Skeleton style={{ borderRadius: 'var(--radius-lg)', height: 140 }} />
      <Skeleton style={{ height: 16, width: '75%' }} />
      <Skeleton style={{ height: 14, width: '55%' }} />
      <div style={{ display: 'flex', gap: 8 }}>
        <Skeleton style={{ height: 24, width: 56 }} />
        <Skeleton style={{ height: 24, width: 72 }} />
      </div>
    </div>
  ),
}

/* The three shapes: a block for media and rows, a text line with the smaller
   radius, and a circle for an avatar. */
export const Shapes: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: 16, maxWidth: '100%', width: 360 }}>
      <Skeleton shape="circle" style={{ height: 40, width: 40 }} />
      <div style={{ display: 'grid', flex: 1, gap: 8 }}>
        <Skeleton shape="text" style={{ height: 14, width: '70%' }} />
        <Skeleton shape="text" style={{ height: 12, width: '45%' }} />
      </div>
      <Skeleton style={{ height: 40, width: 64 }} />
    </div>
  ),
}

const copy = {
  body: 'The boat leaves at 6:40. I put your ticket in the blue folder.',
  title: 'Ines Duarte',
}

/* A line takes the height of the type it stands in, so the words replace it without moving
   anything: each pair is the same height at every text size. */
export const Lines: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: '100%', width: 480 }}>
      {['text-xs', 'text-sm', 'text-base', 'text-xl'].map(size => (
        <div
          className={size}
          key={size}
          style={{ display: 'grid', gap: 24, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
        >
          <div data-testid="lines">
            <div>
              <Skeleton shape="line" style={{ width: '60%' }} />
            </div>
            <p style={{ margin: 0 }}>
              <Skeleton shape="line" />
              <Skeleton shape="line" style={{ width: '40%' }} />
            </p>
          </div>
          <div data-testid="words">
            <div>{copy.title}</div>
            <p style={{ height: '2lh', margin: 0, overflow: 'hidden' }}>{copy.body}</p>
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const words = canvas.getAllByTestId('words')
    for (const [index, lines] of canvas.getAllByTestId('lines').entries()) {
      await expect(lines.firstElementChild?.getBoundingClientRect().height).toBeCloseTo(
        words[index]?.firstElementChild?.getBoundingClientRect().height ?? 0,
        1
      )
    }
  },
}

/* On a coloured face: neutral, first, stands out as a patch; ink, second, draws from the text colour there. */
export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, maxWidth: '100%', width: 320 }}>
      {(['neutral', 'ink'] as const).map(tone => (
        <div
          className="bg-category-blue text-on-category-foreground"
          key={tone}
          style={{ borderRadius: 'var(--radius-lg)', display: 'flex', gap: 12, padding: 16 }}
        >
          <Skeleton shape="circle" style={{ height: 40, width: 40 }} tone={tone} />
          <div style={{ flex: 1 }}>
            <Skeleton shape="line" style={{ width: '60%' }} tone={tone} />
            <Skeleton shape="line" style={{ width: '40%' }} tone={tone} />
          </div>
        </div>
      ))}
    </div>
  ),
}

/* Many placeholders at once: still, so the board does not repaint every frame. */
export const Still: Story = {
  tags: ['no-visual'],
  render: () => (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(4, 64px)' }}>
      {Array.from({ length: 12 }, (_, index) => (
        <Skeleton animated={false} key={index} style={{ height: 64 }} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const cell of canvasElement.querySelectorAll('[data-slot="skeleton"]')) {
      await expect(getComputedStyle(cell, '::after').content).toBe('none')
    }
  },
}

/* The muted pulse resolves against each DS theme × mode surface. */
export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <div style={{ display: 'grid', gap: 12, width: 'min(36rem, 80vw)' }}>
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
                gap: 12,
                padding: '0.75rem',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)', width: 96 }}>
                {theme} / {mode}
              </span>
              <div style={{ display: 'grid', flex: 1, gap: 8, minWidth: 0 }}>
                <Skeleton style={{ height: 16, width: '80%' }} />
                <Skeleton style={{ height: 12, width: '55%' }} />
              </div>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

export const Endpoints: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <UIProvider designLanguage="web" input="pointer">
        <EndpointSkeleton label="Web" />
      </UIProvider>
      <UIProvider designLanguage="ios" input="touch">
        <EndpointSkeleton label="iOS touch" />
      </UIProvider>
      <UIProvider density="compact" designLanguage="web" input="pointer">
        <EndpointSkeleton label="Compact extension" />
      </UIProvider>
    </div>
  ),
}

function EndpointSkeleton({ label }: { label: string }) {
  return (
    <div style={{ background: 'var(--a63-surface-panel)', display: 'grid', gap: 8, padding: 12 }}>
      <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>{label}</span>
      <Skeleton style={{ height: 16, width: 200 }} />
    </div>
  )
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(skeletonContract, null, 2)}
    </pre>
  ),
}

/* Forced colors drop the fill; each placeholder keeps a GrayText edge. */
export const ForcedColors: Story = {
  render: () => (
    <div aria-busy="true" style={{ display: 'grid', gap: 8, width: 240 }}>
      <Skeleton style={{ height: 120 }} />
      <Skeleton style={{ height: 16, width: '70%' }} />
      <Skeleton style={{ height: 16, width: '40%' }} />
    </div>
  ),
}
