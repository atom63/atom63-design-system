import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  Input,
  Switch,
} from '@atom63/ui-react'
import { useId } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Receipts() {
  const id = useId()
  return (
    <FieldSet className="w-full max-w-xs">
      <FieldLegend>Receipts</FieldLegend>
      <FieldDescription>Sent on the first of the month.</FieldDescription>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={id}>Email</FieldLabel>
          <Input defaultValue="mina@studio" id={id} />
          <FieldError>Add the part after the dot.</FieldError>
        </Field>
        <FieldSeparator>or</FieldSeparator>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Text message</FieldTitle>
            <FieldDescription>To the number on file.</FieldDescription>
          </FieldContent>
          <Switch aria-label="Text message" defaultChecked />
        </Field>
      </FieldGroup>
    </FieldSet>
  )
}

function Email({ disabled, error, value }: { disabled?: boolean; error?: string; value: string }) {
  const id = useId()
  return (
    <Field className="w-full" disabled={disabled} invalid={error !== undefined}>
      <FieldLabel htmlFor={id}>Email</FieldLabel>
      <Input defaultValue={value} disabled={disabled} id={id} />
      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        <FieldDescription>We send receipts here.</FieldDescription>
      )}
    </Field>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Receipts />,
  base: <Email value="mina@studio.co" />,
  states: {
    disabled: <Email disabled value="mina@studio.co" />,
    invalid: <Email error="Add the part after the dot." value="mina@studio" />,
  },
}
