import { Button, Spot } from '@atom63/ui-react'
import { Bell } from 'lucide-react'

export default function SpotDemo() {
  return (
    <div className="grid w-full max-w-xs grid-cols-1 justify-items-center gap-section text-center">
      <Spot aspect="wide">
        <Bell aria-hidden />
      </Spot>
      <div className="grid gap-item">
        <h3 className="m-0 text-lg font-semibold">Know when the tide turns</h3>
        <p className="m-0 text-sm text-pretty text-muted-foreground">
          One quiet reminder an hour before high water, on the days you go out.
        </p>
      </div>
      <Button className="w-full">Turn on reminders</Button>
    </div>
  )
}
