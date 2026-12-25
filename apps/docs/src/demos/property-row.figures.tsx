import { Button, PropertyRow, Slider } from '@atom63/ui-react'
import { Blend, RotateCcw } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Opacity({ disabled }: { disabled?: boolean }) {
  return (
    <PropertyRow className="w-full max-w-xs" disabled={disabled} label="Opacity" value="80%">
      <Slider aria-label="Opacity" defaultValue={80} disabled={disabled} />
    </PropertyRow>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <PropertyRow
      actions={
        <Button aria-label="Reset opacity" size="icon-xs" tone="muted" variant="ghost">
          <RotateCcw />
        </Button>
      }
      className="w-full max-w-xs"
      icon={<Blend />}
      label="Opacity"
      value="80%"
    >
      <Slider aria-label="Opacity" defaultValue={80} />
    </PropertyRow>
  ),
  base: <Opacity />,
  stateLayout: 'pair',
  states: { disabled: <Opacity disabled /> },
}
