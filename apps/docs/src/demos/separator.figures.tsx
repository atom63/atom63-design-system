import { Separator } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  base: (
    <div className="grid w-full max-w-48 gap-item text-sm">
      <span>Subtotal</span>
      <Separator />
      <span>Total</span>
    </div>
  ),
}
