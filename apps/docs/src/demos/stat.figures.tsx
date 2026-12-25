import { Stat } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const REVENUE = (
  <Stat
    change={{ direction: 'up', text: '+12.4%', tone: 'positive' }}
    comparison="vs May"
    label="Revenue"
    value="$48,210"
  />
)

export const figures: ComponentFigures = {
  anatomy: REVENUE,
  anatomyZoom: 2,
  base: REVENUE,
}
