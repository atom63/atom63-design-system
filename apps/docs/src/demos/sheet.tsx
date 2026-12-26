import {
  Button,
  Checkbox,
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
  Label,
  Sheet,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@atom63/ui-react'
import { type ComponentProps, useId } from 'react'

const STATUSES = ['Paid', 'Sent', 'Overdue']

export default function SheetDemo(props: ComponentProps<typeof Sheet>) {
  const id = useId()
  return (
    <Sheet {...props}>
      <SheetTrigger render={<Button variant="outline">Filter invoices</Button>} />
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filter invoices</SheetTitle>
          <SheetDescription>128 invoices since January</SheetDescription>
        </SheetHeader>
        <SheetPanel className="grid grid-cols-1 content-start gap-section">
          <Field>
            <FieldLabel htmlFor={`${id}-client`}>Client</FieldLabel>
            <Input id={`${id}-client`} placeholder="Any client" />
          </Field>
          <FieldSet>
            <FieldLegend variant="label">Status</FieldLegend>
            {STATUSES.map(status => (
              <div className="flex items-center gap-item" key={status}>
                <Checkbox defaultChecked={status === 'Overdue'} id={`${id}-${status}`} />
                <Label htmlFor={`${id}-${status}`}>{status}</Label>
              </div>
            ))}
          </FieldSet>
        </SheetPanel>
        <SheetFooter>
          <SheetClose render={<Button variant="ghost">Clear</Button>} />
          <SheetClose render={<Button variant="primary">Show 9 invoices</Button>} />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
