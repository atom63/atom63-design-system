import { VideoBlock } from '@atom63/mdx/blocks'
import '@atom63/ui-react/styles.css'
import '@atom63/mdx/styles/index.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

const SAMPLE_SRC =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'

const meta = {
  title: 'MDX/Blocks/Video Block',
  tags: ['!autodocs'],
  component: VideoBlock,
  parameters: { layout: 'padded' },
  args: {
    title: 'Big Buck Bunny — sample clip',
    src: SAMPLE_SRC,
    captionPolicy: 'decorative',
  },
  decorators: [
    Story => (
      <div style={{ maxWidth: '48rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof VideoBlock>

export default meta

// VideoBlock's props are a union, which `typeof meta` narrows to `never`.
type Story = StoryObj<typeof VideoBlock>

export const Default: Story = {}

export const WithCaption: Story = {
  name: 'With caption',
  args: {
    caption: 'A short animated sample clip rendered inside the MDX video block.',
    showCaption: true,
  },
}

/* `fit` shows only on a decoded frame, and the visual run never loads the remote
   sample, so this holds no baseline (it would be Default's). */
export const CoverFit: Story = {
  name: 'Cover fit',
  tags: ['no-visual'],
  args: {
    fit: 'cover',
  },
}

/* Without native controls, an autoplaying loop gets a pause and play toggle
   (WCAG 2.2.2). Under reduced motion it does not start by itself, which is how the
   visual run captures it, so it holds no baseline (it would be the decorative loop's). */
export const AutoplayLoop: Story = {
  name: 'Autoplay + loop (muted)',
  tags: ['no-visual'],
  args: {
    autoPlay: true,
    loop: true,
    controls: false,
  },
}

export const DecorativeBackground: Story = {
  name: 'Decorative (no controls)',
  render: () => (
    <VideoBlock
      autoPlay
      captionPolicy="decorative"
      controls={false}
      loop
      muted
      src={SAMPLE_SRC}
      title="Decorative background loop"
    />
  ),
}
