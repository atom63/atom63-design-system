import {
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@atom63/ui-react'
import { Minus, Plus } from 'lucide-react'
import { type ComponentProps, useState } from 'react'

export default function DrawerDemo(props: ComponentProps<typeof Drawer>) {
  const [minutes, setMinutes] = useState(30)

  return (
    <Drawer {...props}>
      <DrawerTrigger render={<Button variant="outline">Set a goal</Button>} />
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Reading goal</DrawerTitle>
          <DrawerDescription>You read 24 minutes a day last week.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex items-center justify-center gap-section">
          <Button
            aria-label="5 minutes less"
            disabled={minutes <= 5}
            onClick={() => setMinutes(minutes - 5)}
            size="icon"
            variant="outline"
          >
            <Minus />
          </Button>
          <p aria-live="polite" className="w-28 text-center">
            <span className="block text-5xl font-medium tabular-nums">{minutes}</span>
            <span className="text-sm text-muted-foreground">minutes a day</span>
          </p>
          <Button
            aria-label="5 minutes more"
            onClick={() => setMinutes(minutes + 5)}
            size="icon"
            variant="outline"
          >
            <Plus />
          </Button>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="primary">Set goal</Button>} />
          <DrawerClose render={<Button variant="ghost">Cancel</Button>} />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
