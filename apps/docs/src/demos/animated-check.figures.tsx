import { AnimatedCheck } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  anatomy: <AnimatedCheck className="text-5xl" variant="static" />,
  anatomyZoom: 3,
  base: <AnimatedCheck className="text-5xl" variant="static" />,
  states: { mounting: null, 'reduced-motion': null },
}
