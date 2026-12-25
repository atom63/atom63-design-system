import { Checkbox, CheckboxGroup, type CheckboxProps, Label } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Option(props: CheckboxProps) {
  return (
    <Label>
      <Checkbox {...props} />
      Gift wrap
    </Label>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <CheckboxGroup aria-label="Extras" defaultValue={['wrap']}>
      <Label>
        <Checkbox value="wrap" />
        Gift wrap
      </Label>
      <Label>
        <Checkbox value="card" />
        Greeting card
      </Label>
    </CheckboxGroup>
  ),
  anatomyZoom: 2,
  base: <Option />,
  states: {
    checked: <Option defaultChecked />,
    disabled: <Option defaultChecked disabled />,
    indeterminate: <Option indeterminate />,
    invalid: <Option aria-invalid />,
  },
}
