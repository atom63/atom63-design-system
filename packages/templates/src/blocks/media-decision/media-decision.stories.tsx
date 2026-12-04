import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { candidates } from '../../media-fixtures'
import {
  inMain,
  landmarkParameters,
  phoneGlobals,
  ThemeMatrix,
  themeMatrixParameters,
} from '../../story-matrix'
import { MediaDecision, type MediaDecisionProps } from './media-decision'

const noop = () => undefined

const args: MediaDecisionProps = {
  candidates,
  count: 8,
  index: 2,
  onChoose: noop,
  onExit: noop,
  onNext: noop,
  onPrevious: noop,
  onReject: noop,
  onRevise: noop,
  onSelectedChange: noop,
  prompt: 'Which pose should lead the landing page? v2 pushes the expression further.',
  selected: 'v2',
  title: 'Hero · mascot pose',
}

/* The pick is the page's state; the stories hold it so the tiles and keys answer. */
function Stateful(props: MediaDecisionProps) {
  const [selected, setSelected] = useState(props.selected)
  return <MediaDecision {...props} onSelectedChange={setSelected} selected={selected} />
}

const meta = {
  title: 'Templates/Blocks/Media decision',
  component: MediaDecision,
  parameters: { ...landmarkParameters, layout: 'padded' },
  decorators: [inMain],
  args,
  render: props => <Stateful {...props} />,
} satisfies Meta<typeof MediaDecision>

export default meta

type Story = StoryObj<typeof meta>

export const Desktop: Story = {}

export const Phone: Story = { globals: phoneGlobals }

/* Nothing picked yet: the main action asks for a pick instead of naming one. */
export const NothingPicked: Story = { args: { selected: null } }

/* Two candidates still rendering and one that failed, which leaves the choice. */
export const LoadingAndFailed: Story = {
  args: {
    candidates: candidates.map((candidate, index) =>
      index === 1
        ? { ...candidate, status: 'failed' }
        : index > 1
          ? { ...candidate, status: 'loading' }
          : candidate
    ),
    selected: 'v1',
  },
}

export const TwoCandidates: Story = { args: { candidates: candidates.slice(0, 2), selected: null } }

/* One decision per theme and mode; only the first keeps the keys, so the rest render without them. */
export const Themes: Story = {
  parameters: themeMatrixParameters,
  render: props => (
    <ThemeMatrix>
      <MediaDecision {...props} candidates={candidates.slice(0, 2)} headingLevel={2} />
    </ThemeMatrix>
  ),
}
