import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Range({ pressed, target }: { pressed?: string; target?: string }) {
  return (
    <ButtonGroup aria-label="Time range">
      {['Day', 'Week', 'Month'].map(range => (
        <Button
          aria-pressed={range === pressed}
          data-figure-target={range === target ? '' : undefined}
          key={range}
          variant="outline"
        >
          {range}
        </Button>
      ))}
    </ButtonGroup>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <ButtonGroup aria-label="Post" orientation="vertical">
      <ButtonGroupText>Draft</ButtonGroupText>
      <Button variant="outline">Preview</Button>
      <Button variant="outline">Schedule</Button>
      <ButtonGroupSeparator orientation="horizontal" />
      <Button variant="primary">Publish</Button>
      <Button variant="destructive">Discard</Button>
    </ButtonGroup>
  ),
  base: <Range />,
  // Several names fit one button, so each points at a different one.
  parts: {
    child: '.a63-ButtonGroup > :nth-child(2)',
    member: '.a63-ButtonGroup > :nth-child(2)',
    'quiet-member': '.a63-ButtonGroup > :nth-child(3)',
    'solid-member': '.a63-ButtonGroup > :last-child',
  },
  states: {
    active: <Range target="Week" />,
    'focus-within': <Range target="Week" />,
    hover: <Range target="Week" />,
    pressed: <Range pressed="Week" />,
  },
}
