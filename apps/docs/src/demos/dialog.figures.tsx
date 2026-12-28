import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'
import DialogDemo from './dialog'

const OPEN = (
  <OpenStage height={320} scrim="Dialog">
    <DialogDemo modal={false} open />
  </OpenStage>
)

export const figures: ComponentFigures = {
  base: OPEN,
  open: { height: 380, props: { defaultOpen: true, modal: false }, scrim: 'Dialog' },
  parts: {
    close: '[data-slot="dialog-footer"] button',
    portal: null,
    root: null,
    trigger: null,
  },
  stateLayout: 'pair',
  states: {
    closed: <DialogDemo />,
    ending: null,
    open: OPEN,
    starting: null,
  },
}
