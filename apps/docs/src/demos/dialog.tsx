import {
  Button,
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldLabel,
  Input,
} from '@atom63/ui-react'
import { type ComponentProps, useId } from 'react'

export default function DialogDemo(props: ComponentProps<typeof Dialog>) {
  const id = useId()
  return (
    <Dialog {...props}>
      <DialogTrigger render={<Button variant="outline">Rename project</Button>} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>Everyone in the workspace sees the new name.</DialogDescription>
        </DialogHeader>
        <DialogPanel>
          <Field>
            <FieldLabel htmlFor={id}>Name</FieldLabel>
            <Input defaultValue="Spring campaign" id={id} />
          </Field>
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost">Cancel</Button>} />
          <DialogClose render={<Button variant="primary">Save</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
