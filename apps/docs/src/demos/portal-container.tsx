import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  PortalContainerProvider,
} from '@atom63/ui-react'
import { type ComponentProps, useState } from 'react'

export default function PortalContainerDemo(props: ComponentProps<typeof Popover>) {
  const [appWindow, setAppWindow] = useState<HTMLDivElement | null>(null)

  return (
    <div
      className="relative isolate h-64 w-full max-w-md overflow-hidden rounded-xl border border-border bg-background"
      ref={setAppWindow}
    >
      <PortalContainerProvider container={appWindow}>
        <div className="flex items-center justify-between gap-group border-b border-border py-item ps-inset pe-item">
          <p className="m-0 text-sm font-medium text-foreground">Spring catalogue</p>
          <Popover {...props}>
            <PopoverTrigger
              render={
                <Button size="sm" variant="outline">
                  Share
                </Button>
              }
            />
            <PopoverContent align="end">
              <PopoverHeader>
                <PopoverTitle>Anyone with the link can view</PopoverTitle>
                <PopoverDescription>12 people have opened it this week.</PopoverDescription>
              </PopoverHeader>
              <Button size="sm">Copy link</Button>
            </PopoverContent>
          </Popover>
        </div>
        <p className="m-0 p-inset text-sm text-muted-foreground">48 pages</p>
      </PortalContainerProvider>
    </div>
  )
}
