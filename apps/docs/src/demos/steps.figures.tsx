import { Steps, type StepsItem } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const STEPS: StepsItem[] = [
  { label: 'Ordered', state: 'done' },
  { label: 'On its way', state: 'current' },
  { label: 'Delivered', state: 'todo' },
]

export const figures: ComponentFigures = {
  // Each variant has parts of its own, so both stand here.
  anatomy: (
    <div className="grid w-full max-w-sm grid-cols-1 gap-10">
      <Steps steps={STEPS} variant="labelled" />
      <Steps steps={STEPS} />
    </div>
  ),
  base: <Steps className="w-full" steps={STEPS} variant="labelled" />,
}
