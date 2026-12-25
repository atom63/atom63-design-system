import { NumberField } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  anatomy: <NumberField aria-label="Seats" className="w-28" defaultValue={8} min={1} />,
  anatomyZoom: 2,
  base: <NumberField aria-label="Seats" className="w-32" defaultValue={8} min={1} />,
  parts: {
    decrement: 'button[aria-label="Decrease"]',
    increment: 'button[aria-label="Increase"]',
  },
  stateLayout: 'pair',
  states: {
    stepless: (
      <NumberField
        aria-label="Seats"
        className="w-32"
        defaultValue={8}
        min={1}
        showSteppers={false}
      />
    ),
  },
}
