import { Sheet, SheetDescription, SheetHeader, SheetContent, SheetTitle } from '@atom63/ui-react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'
import SheetDemo from './sheet'

/** Marks the sheet's own close button as the control that has the focus. */
const FOCUS_CLOSE: object = { 'data-figure-target': 'composed' }

function Panel({ focused }: { focused?: boolean }) {
  return (
    <OpenStage height={240} scrim="Sheet">
      <Sheet modal={false} open>
        <SheetContent
          className="w-60"
          initialFocus={false}
          closeProps={focused ? FOCUS_CLOSE : undefined}
        >
          <SheetHeader>
            <SheetTitle>Invoice 1042</SheetTitle>
            <SheetDescription>Sent on June 9</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </OpenStage>
  )
}

export const figures: ComponentFigures = {
  base: <Panel />,
  open: { height: 480, props: { defaultOpen: true, modal: false }, scrim: 'Sheet' },
  parts: {
    close: '[data-slot="sheet-footer"] button',
    'close-button': '.a63-Sheet-close-button',
    popup: '.a63-Sheet-popup',
    portal: null,
    root: null,
    trigger: null,
  },
  stateLayout: 'pair',
  states: {
    closed: <SheetDemo />,
    ending: null,
    'focus-visible': <Panel focused />,
    open: <Panel />,
    starting: null,
  },
}
