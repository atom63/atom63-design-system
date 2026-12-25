import { Field, FieldLabel, Input, Label } from '@atom63/ui-react'
import { Lock } from 'lucide-react'
import { useId } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Named({ disabled }: { disabled?: boolean }) {
  const id = useId()
  return (
    <div className="grid w-full grid-cols-1 gap-item">
      <Label htmlFor={id}>Work email</Label>
      <Input defaultValue="mina@studio.co" disabled={disabled} id={id} />
    </div>
  )
}

function Refused() {
  const id = useId()
  return (
    <Field className="w-full" invalid>
      <FieldLabel htmlFor={id}>Work email</FieldLabel>
      <Input defaultValue="mina@studio" id={id} />
    </Field>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Label>
      <Lock aria-hidden className="size-3.5" />
      Passcode
    </Label>
  ),
  anatomyZoom: 2,
  base: <Named />,
  states: { disabled: <Named disabled />, invalid: <Refused /> },
}
