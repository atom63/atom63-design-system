import { Separator } from '@atom63/ui-react'

const FACTS = ['Oslo', '12 rooms', 'Open all year']

export default function SeparatorDemo() {
  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-group">
      <div className="grid gap-tight">
        <h3 className="m-0 text-lg font-semibold">Hotel Bryggen</h3>
        <p className="m-0 text-sm text-pretty text-muted-foreground">
          A boathouse from 1908, with a sauna on the water.
        </p>
      </div>
      <Separator />
      <div className="flex h-5 items-center gap-group text-sm">
        {FACTS.map((fact, index) => (
          <div className="flex h-full items-center gap-group" key={fact}>
            {index > 0 ? <Separator orientation="vertical" /> : null}
            {fact}
          </div>
        ))}
      </div>
    </div>
  )
}
