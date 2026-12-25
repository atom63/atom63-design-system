import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@atom63/ui-react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

function Notify({ open }: { open?: boolean }) {
  return (
    <Popover open={open}>
      <PopoverTrigger render={<Button variant="outline">Notify me</Button>} />
      <PopoverContent initialFocus={false}>
        <PopoverHeader>
          <PopoverTitle>You follow this page</PopoverTitle>
          <PopoverDescription>Mentions and comments reach you by email.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}

const OPEN = (
  <OpenStage height={160}>
    <div className="h-32">
      <Notify open />
    </div>
  </OpenStage>
)

export const figures: ComponentFigures = {
  base: OPEN,
  open: { height: 320, props: { defaultOpen: true } },
  // The trigger is the anchor here; `PopoverAnchor` replaces it.
  parts: {
    anchor: null,
    close: '.a63-Popover-popup > button',
    portal: null,
    root: null,
    trigger: 'button[aria-haspopup="dialog"]',
  },
  stateLayout: 'pair',
  states: {
    closed: <Notify />,
    ending: null,
    open: OPEN,
    starting: null,
  },
}
