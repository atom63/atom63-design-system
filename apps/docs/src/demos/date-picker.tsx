import { Field, FieldDescription, FieldLabel, Textarea } from '@atom63/ui-react'
import { DatePicker, type DatePickerProps } from '@atom63/ui-react/calendar'

export default function DatePickerDemo({ defaultOpen }: Pick<DatePickerProps, 'defaultOpen'>) {
  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-group">
      <Field>
        <FieldLabel htmlFor="due-date">Payment due</FieldLabel>
        <DatePicker
          defaultOpen={defaultOpen}
          defaultValue={new Date(2027, 5, 18)}
          id="due-date"
          locale="en-US"
        />
        <FieldDescription>We send a reminder three days before.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="invoice-note">Note to the client</FieldLabel>
        <Textarea id="invoice-note" placeholder="Thanks for a lovely project" className="h-48" />
      </Field>
    </div>
  )
}
