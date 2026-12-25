import { AnimatedCheck, Button } from '@atom63/ui-react'
import { useState } from 'react'

export default function AnimatedCheckDemo() {
  const [sent, setSent] = useState(1)

  return (
    <div className="grid w-full max-w-xs grid-cols-1 justify-items-center gap-group text-center">
      <span className="grid size-16 place-items-center rounded-full bg-category-green-subtle text-3xl text-category-green-subtle-foreground">
        <AnimatedCheck key={sent} />
      </span>
      <div aria-live="polite" className="grid gap-tight">
        <h3 className="m-0 text-lg font-semibold">{sent * 48} euros sent</h3>
        <p className="m-0 text-sm text-muted-foreground">Mara gets it within a minute.</p>
      </div>
      <Button onClick={() => setSent(sent + 1)} variant="outline">
        Send 48 more
      </Button>
    </div>
  )
}
