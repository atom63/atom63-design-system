import type { Meta, StoryObj } from '@storybook/react-vite'

import { decisions } from '../../media-fixtures'
import {
  landmarkParameters,
  phoneGlobals,
  tabletGlobals,
  ThemeMatrix,
  themeMatrixParameters,
  wideGlobals,
} from '../../story-matrix'
import { MediaReviewPage } from './media-review-page'

const meta = {
  title: 'Templates/Pages/Media review page',
  component: MediaReviewPage,
  parameters: { ...landmarkParameters, layout: 'fullscreen' },
  args: { decisions, onDecide: () => undefined, onExit: () => undefined },
} satisfies Meta<typeof MediaReviewPage>

export default meta

type Story = StoryObj<typeof meta>

export const Desktop: Story = {}

/* Below the page's `lg` width the inspector drops away and the decision takes the screen. */
export const Tablet: Story = { globals: tabletGlobals }

export const Wide: Story = { globals: wideGlobals }

export const Phone: Story = { globals: phoneGlobals }

/* Past the last decision: the queue is cleared. */
export const Done: Story = { args: { initialIndex: decisions.length } }

export const Themes: Story = {
  args: { decisions: decisions.slice(2) },
  parameters: { ...themeMatrixParameters, layout: 'padded' },
  render: props => (
    <ThemeMatrix frame>
      <MediaReviewPage {...props} />
    </ThemeMatrix>
  ),
}
