import { Label, NumberField } from '@atom63/ui-react'
import { useState } from 'react'

const PRICE = 12

export default function NumberFieldDemo() {
  const [seats, setSeats] = useState(8)
  return (
    <div className="grid w-full max-w-xs grid-cols-1 gap-group">
      <div className="flex items-center justify-between gap-group">
        <div className="grid grid-cols-1 gap-tight">
          <Label htmlFor="seats">Seats</Label>
          <p className="text-sm text-muted-foreground">${PRICE} each a month</p>
        </div>
        <NumberField
          className="w-28 shrink-0"
          decrementLabel="Remove a seat"
          id="seats"
          incrementLabel="Add a seat"
          max={50}
          min={1}
          onValueChange={value => setSeats(value ?? 1)}
          value={seats}
        />
      </div>
      <div className="flex items-baseline justify-between gap-group border-t border-border pt-group">
        <span className="text-sm">Monthly total</span>
        <output className="font-medium tabular-nums" htmlFor="seats">
          ${seats * PRICE}
        </output>
      </div>
    </div>
  )
}
