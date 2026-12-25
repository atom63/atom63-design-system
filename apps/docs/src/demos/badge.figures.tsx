import { Badge } from '@atom63/ui-react'
import { X } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const FILTER = (
  <Badge render={<button type="button" />} variant="secondary">
    Design
    <X aria-hidden />
  </Badge>
)

export const figures: ComponentFigures = {
  anatomy: (
    <Badge dot="green" variant="outline">
      Live
    </Badge>
  ),
  anatomyZoom: 3,
  base: <Badge variant="secondary">Design</Badge>,
  states: {
    disabled: (
      <Badge render={<button disabled type="button" />} variant="secondary">
        Design
        <X aria-hidden />
      </Badge>
    ),
    'focus-visible': FILTER,
    interactive: FILTER,
  },
}
