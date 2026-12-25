import type { Meta, StoryObj } from '@storybook/react-vite'

import { Spinner } from './spinner'

const meta = {
  title: 'UI React/Spinner',
  component: Spinner,
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Spinner />
      <span>Loading component data</span>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner className="size-3" />
      <Spinner className="size-5" />
      <Spinner className="size-8" />
    </div>
  ),
  /* A size utility wins over the built-in 16px. */
  play: async ({ canvasElement }) => {
    const widths = [...canvasElement.querySelectorAll('[data-slot="spinner"]')].map(
      spinner => getComputedStyle(spinner).width
    )
    if (widths.join() !== '12px,20px,32px') throw new Error(`Spinners are ${widths.join()} wide`)
  },
}

/* Playground in dark mode, so visual regression covers dark for this component,
   which has no Themes matrix. The global applies to <html>, so portals are dark too. */
export const Dark: Story = { ...Playground, globals: { mode: 'dark' } }
