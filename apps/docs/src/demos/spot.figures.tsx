import { Spot } from '@atom63/ui-react'
import { Bell } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  anatomy: (
    <Spot className="max-w-56">
      <Bell aria-hidden />
    </Spot>
  ),
  base: <Spot className="max-w-40" />,
}
