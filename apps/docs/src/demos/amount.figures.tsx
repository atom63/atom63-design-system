import { Amount } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const PRICE = <Amount currency="USD" locale="en-US" value={13.25} />

export const figures: ComponentFigures = {
  anatomy: PRICE,
  anatomyZoom: 2,
  base: PRICE,
}
