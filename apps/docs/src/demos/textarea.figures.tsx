import { Textarea } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const NOTE = 'Please leave the parcel with the neighbour at number 14.'

export const figures: ComponentFigures = {
  anatomy: <Textarea aria-label="Delivery note" className="max-w-52" defaultValue={NOTE} />,
  anatomyZoom: 2,
  base: <Textarea aria-label="Delivery note" defaultValue={NOTE} />,
  states: {
    disabled: <Textarea aria-label="Delivery note" defaultValue={NOTE} disabled />,
    invalid: <Textarea aria-label="Delivery note" defaultValue="Ring" invalid />,
  },
}
