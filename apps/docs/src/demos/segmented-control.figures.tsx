import { SegmentedControl } from '@atom63/ui-react'
import { Columns3, List } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Range({ disabled, value }: { disabled?: boolean; value?: string }) {
  return (
    <SegmentedControl
      aria-label="Time range"
      defaultValue={value}
      disabled={disabled}
      items={[
        { label: 'Day', value: 'day' },
        { label: 'Week', value: 'week' },
        { label: 'Month', value: 'month' },
      ]}
    />
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <SegmentedControl
      aria-label="View"
      className="w-full max-w-60"
      fullWidth
      defaultValue="board"
      items={[
        { icon: <List aria-hidden />, label: 'List', value: 'list' },
        { icon: <Columns3 aria-hidden />, label: 'Board', value: 'board' },
      ]}
    />
  ),
  base: <Range />,
  states: {
    disabled: <Range disabled value="week" />,
    'focus-visible': <Range value="week" />,
    hover: <Range value="week" />,
    selected: <Range value="week" />,
  },
}
