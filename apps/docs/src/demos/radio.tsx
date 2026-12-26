import { Label, RadioGroupItem, RadioGroup } from '@atom63/ui-react'

const DELIVERY = [
  { arrives: 'Tuesday to Thursday', label: 'Standard', price: 'Free', value: 'standard' },
  { arrives: 'Tomorrow before noon', label: 'Express', price: '$9', value: 'express' },
  { arrives: 'Ready in two hours', label: 'Pick up in store', price: 'Free', value: 'pickup' },
]

export default function RadioDemo() {
  return (
    <RadioGroup aria-label="Delivery" className="w-full max-w-xs gap-group" defaultValue="express">
      {DELIVERY.map(({ arrives, label, price, value }) => (
        <Label className="items-start" key={value}>
          <RadioGroupItem value={value} />
          <span className="grid flex-1 grid-cols-1 gap-tight">
            {label}
            <span className="font-normal text-muted-foreground">{arrives}</span>
          </span>
          <span className="tabular-nums">{price}</span>
        </Label>
      ))}
    </RadioGroup>
  )
}
