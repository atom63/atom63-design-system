import { Switch } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  anatomy: <Switch aria-label="Sound" defaultChecked />,
  anatomyZoom: 3,
  base: <Switch aria-label="Sound" />,
  states: {
    disabled: <Switch aria-label="Sound" disabled />,
    on: <Switch aria-label="Sound" defaultChecked />,
  },
}
