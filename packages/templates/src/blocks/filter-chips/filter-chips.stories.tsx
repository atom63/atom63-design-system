import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import {
  inMain,
  landmarkParameters,
  phoneGlobals,
  ThemeMatrix,
  themeMatrixParameters,
} from '../../story-matrix'
import { FilterChips, type FilterChipsProps } from './filter-chips'

const chips = [
  { count: 128, label: 'All', value: 'all' },
  { count: 64, label: 'Photos', value: 'photos' },
  { count: 31, label: 'Renders', value: 'renders' },
  { count: 18, label: 'Sketches', value: 'sketches' },
  { count: 9, label: 'Storyboards', value: 'storyboards' },
  { count: 6, label: 'Covers', value: 'covers' },
]

/* The filter is the page's state; the stories hold it so the chips answer. */
function Stateful(props: FilterChipsProps) {
  const [value, setValue] = useState(props.value)
  return <FilterChips {...props} onValueChange={setValue} value={value} />
}

const meta = {
  title: 'Templates/Blocks/Filter chips',
  component: FilterChips,
  parameters: { ...landmarkParameters, layout: 'padded' },
  decorators: [inMain],
  args: { 'aria-label': 'Filter pictures', chips, onValueChange: () => undefined, value: 'all' },
  render: props => <Stateful {...props} />,
} satisfies Meta<typeof FilterChips>

export default meta

type Story = StoryObj<typeof meta>

export const Desktop: Story = {}

/* Six chips do not fit a phone: the row scrolls sideways and stays one line. */
export const Phone: Story = { globals: phoneGlobals }

/* Chips without counts, for a filter whose sizes are not known. */
export const WithoutCounts: Story = {
  args: { chips: chips.map(({ label, value }) => ({ label, value })), value: 'photos' },
}

export const Themes: Story = {
  parameters: themeMatrixParameters,
  render: props => (
    <ThemeMatrix>
      <FilterChips {...props} chips={chips.slice(0, 4)} />
    </ThemeMatrix>
  ),
}
