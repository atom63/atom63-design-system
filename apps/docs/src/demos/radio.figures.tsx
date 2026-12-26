import { Label, RadioGroupItem, RadioGroup } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Option({
  checked,
  disabled,
  invalid,
}: {
  checked?: boolean
  disabled?: boolean
  invalid?: boolean
}) {
  return (
    <RadioGroup aria-label="Delivery" defaultValue={checked ? 'express' : undefined}>
      <Label>
        <RadioGroupItem aria-invalid={invalid} disabled={disabled} value="express" />
        Express
      </Label>
    </RadioGroup>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <RadioGroup aria-label="Delivery" defaultValue="standard">
      <Label>
        <RadioGroupItem value="standard" />
        Standard
      </Label>
      <Label>
        <RadioGroupItem value="express" />
        Express
      </Label>
    </RadioGroup>
  ),
  anatomyZoom: 2,
  base: <Option />,
  states: {
    checked: <Option checked />,
    disabled: <Option checked disabled />,
    invalid: <Option invalid />,
  },
}
