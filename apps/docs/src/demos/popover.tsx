import {
  Button,
  Label,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Switch,
} from '@atom63/ui-react'
import { Bell } from 'lucide-react'
import { type ComponentProps, useId } from 'react'

const ALERTS = [
  { label: 'Mentions', on: true },
  { label: 'Comments', on: true },
  { label: 'Every edit', on: false },
]

export default function PopoverDemo(props: ComponentProps<typeof Popover>) {
  const id = useId()
  return (
    <div className="min-h-72 w-full max-w-md rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between gap-group border-b border-border py-item ps-inset pe-item">
        <p className="m-0 text-sm font-medium text-foreground">Spring catalogue</p>
        <Popover {...props}>
          <PopoverTrigger
            render={
              <Button size="sm" variant="outline">
                <Bell aria-hidden />
                Notify me
              </Button>
            }
          />
          <PopoverContent align="end">
            <PopoverHeader>
              <PopoverTitle>Notify me about</PopoverTitle>
              <PopoverDescription>In the spring catalogue only.</PopoverDescription>
            </PopoverHeader>
            <div className="grid grid-cols-1 gap-item py-item">
              {ALERTS.map(alert => (
                <div className="flex items-center justify-between gap-group" key={alert.label}>
                  <Label htmlFor={`${id}-${alert.label}`}>{alert.label}</Label>
                  <Switch defaultChecked={alert.on} id={`${id}-${alert.label}`} />
                </div>
              ))}
            </div>
            <PopoverClose render={<Button size="sm">Done</Button>} />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
