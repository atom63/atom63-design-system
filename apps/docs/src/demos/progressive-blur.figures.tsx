import type { ComponentFigures } from '../components/figures/figure-types'
import ProgressiveBlurDemo from './progressive-blur'

export const figures: ComponentFigures = {
  base: <ProgressiveBlurDemo />,
  parts: { layer: '[data-slot="progressive-blur"] > div:nth-child(8)' },
}
