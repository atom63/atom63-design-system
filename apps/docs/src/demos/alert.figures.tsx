import { Alert, AlertDescription, AlertIcon, AlertTitle } from '@atom63/ui-react'
import { CircleCheck } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  base: (
    <Alert variant="success">
      <AlertIcon>
        <CircleCheck aria-hidden />
      </AlertIcon>
      <AlertTitle>Card updated</AlertTitle>
      <AlertDescription>Your plan renews on 14 March.</AlertDescription>
    </Alert>
  ),
  stateLayout: 'pair',
}
