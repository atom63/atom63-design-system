import { textTickerContract, themes } from '@atom63/ui-foundation'
import { TextTicker, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'UI React/TextTicker',
  component: TextTicker,
  args: {
    children: 'Now playing — A very long track title that will overflow its container',
    variant: 'marquee',
    autoPlay: false,
    marqueeSpeed: 24,
    marqueeDelay: 0,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['truncate', 'marquee'] },
    autoPlay: { control: 'inline-radio', options: [false, true, 'once'] },
    marqueeSpeed: { control: { type: 'number', min: 4, max: 60 } },
    marqueeDelay: { control: { type: 'number', min: 0, max: 2000, step: 100 } },
  },
} satisfies Meta<typeof TextTicker>

export default meta
type Story = StoryObj<typeof meta>

const frame = (child: React.ReactNode) => (
  <div
    style={{
      width: 220,
      padding: '0.5rem 0.75rem',
      border: '1px solid var(--a63-border-control)',
      borderRadius: 'var(--a63-control-radius)',
      background: 'var(--a63-surface-panel)',
      color: 'var(--a63-text-primary)',
      fontFamily: 'var(--a63-control-font-family)',
      fontSize: 14,
    }}
  >
    {child}
  </div>
)

/* Hover (or focus) the constrained frame to reveal the scrolling marquee. */
export const Playground: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 8 }}>
      {frame(<TextTicker {...args} tabIndex={0} />)}
      <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>
        Hover or focus the title to reveal the full text
      </span>
    </div>
  ),
}

/* No overflow — the ticker simply renders the text (marquee never engages). */
export const FitsInContainer: Story = {
  args: { children: 'Short title' },
  render: args => frame(<TextTicker {...args} />),
}

/* autoPlay scrolls continuously once the content overflows, no hover needed.
   It pauses on hover and focus and shows a pause toggle (WCAG 2.2.2). */
export const AutoPlay: Story = {
  // Reduced motion leaves the truncated text, so its capture is StaticTruncate's.
  tags: ['no-visual'],
  args: { autoPlay: true },
  render: args => frame(<TextTicker {...args} />),
  play: async ({ canvasElement }) => {
    await new Promise(resolve => setTimeout(resolve, 50))
    const toggle = canvasElement.querySelector<HTMLButtonElement>('button[aria-label="Pause"]')
    // Under reduced motion (the visual run sets it) the ticker stands still and shows no toggle.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (toggle) throw new Error('Expected no pause toggle under reduced motion')
      return
    }
    if (!toggle) throw new Error('Expected the built-in pause toggle')
    toggle.click()
    await new Promise(resolve => setTimeout(resolve, 50))
    if (toggle.getAttribute('aria-pressed') !== 'true') {
      throw new Error('Expected the pause toggle to be pressed')
    }
    const track = canvasElement.querySelector('.a63-TextTicker-marqueeTrack')
    if (!track || getComputedStyle(track).animationPlayState !== 'paused') {
      throw new Error('Expected the marquee track to be paused')
    }
    toggle.click()
    await new Promise(resolve => setTimeout(resolve, 50))
    if (getComputedStyle(track).animationPlayState !== 'running') {
      throw new Error('Expected the marquee track to run again after resuming')
    }
  },
}

/* autoPlay="once" scrolls the text past one time, then settles back on the
   truncated line with its ellipsis. Hover and focus still scroll it after. A
   pass of five seconds or less needs no pause toggle (WCAG 2.2.2). */
export const PlayOnce: Story = {
  // Reduced motion stops it, so its capture is StaticTruncate's; `play` checks the difference.
  tags: ['no-visual'],
  args: { autoPlay: 'once', marqueeSpeed: 2 },
  render: args => frame(<TextTicker {...args} />),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.a63-TextTicker')
    if (canvasElement.querySelector('button')) {
      throw new Error('Expected no pause toggle on a pass of five seconds or less')
    }
    // Under reduced motion (the visual run sets it) the ticker stands still.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    await new Promise(resolve => setTimeout(resolve, 2600))
    if (!root || root.hasAttribute('data-autoplay')) {
      throw new Error('Expected the ticker to settle after one pass')
    }
  },
}

/* The default truncate variant is a plain truncating line. */
export const StaticTruncate: Story = {
  args: { variant: 'truncate' },
  render: args => frame(<TextTicker {...args} />),
}

/* The ticker across all 4 DS themes × light/dark. autoPlay so the marquee is
   visible without hover in the static grid. */
export const Themes: Story = {
  tags: ['no-visual'],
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
                gap: 12,
                padding: '0.75rem',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)', width: 96 }}>
                {theme} / {mode}
              </span>
              {frame(
                <TextTicker variant="marquee" autoPlay marqueeSpeed={24}>
                  Now playing — A very long track title that will overflow its container
                </TextTicker>
              )}
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

/* Compare the same overflow behavior at the supported endpoint densities. */
export const Endpoints: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <UIProvider designLanguage="web" input="pointer">
        {frame(
          <TextTicker variant="marquee" autoPlay>
            Web — a long overflowing title for review
          </TextTicker>
        )}
      </UIProvider>
      <UIProvider designLanguage="ios" input="touch">
        {frame(
          <TextTicker variant="marquee" autoPlay>
            iOS touch — a long overflowing title for review
          </TextTicker>
        )}
      </UIProvider>
      <UIProvider density="compact">
        {frame(
          <TextTicker variant="marquee" autoPlay>
            Compact extension — a long overflowing title
          </TextTicker>
        )}
      </UIProvider>
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(textTickerContract, null, 2)}
    </pre>
  ),
}
