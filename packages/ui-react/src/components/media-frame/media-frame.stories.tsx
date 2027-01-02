import { themes } from '@atom63/ui-foundation'
import { MediaFrame, UIProvider } from '@atom63/ui-react'
import { Image } from '@atom63/ui-react/media'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

/* A drawn picture, so the story needs no file: content with its own colours takes the category palette. */
function Scene() {
  return (
    <svg aria-hidden preserveAspectRatio="xMidYMid slice" viewBox="0 0 100 100">
      <rect fill="var(--a63-category-sky-subtle)" height="100" width="100" />
      <circle cx="66" cy="38" fill="var(--a63-category-amber)" r="12" />
      <path d="M0 74 30 48l22 20 16-12 32 26v18H0z" fill="var(--a63-category-green)" />
    </svg>
  )
}

const meta = {
  title: 'UI React/MediaFrame',
  component: MediaFrame,
  decorators: [
    Story => (
      <div style={{ width: 'min(640px, calc(100vw - 32px))' }}>
        <Story />
      </div>
    ),
  ],
  args: { children: <Scene />, maxHeight: 320, ratio: 1.5 },
} satisfies Meta<typeof MediaFrame>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** One place, 20rem high: a wide picture fills its width, a square and a tall one its height. */
export const Ratios: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {[21 / 9, 1, 4 / 5].map(ratio => (
        <MediaFrame key={ratio} maxHeight={320} ratio={ratio}>
          <Scene />
        </MediaFrame>
      ))}
    </div>
  ),
}

/** No file yet: the box is already its final size. */
export const BeforeTheFile: Story = {
  render: () => <MediaFrame maxHeight={320} ratio={4 / 5} />,
}

/** An `Image` fills the frame and leaves the edge to it. */
export const WithImage: Story = {
  render: () => (
    <MediaFrame maxHeight={320} ratio={1.5}>
      <Image alt="" aspectRatio="fill" fallbackText="No picture" />
    </MediaFrame>
  ),
}

export const Themes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div style={{ background: 'var(--a63-surface-page)', padding: '0.75rem' }}>
              <MediaFrame maxHeight={120} ratio={1.5}>
                <Scene />
              </MediaFrame>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
