import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleIndicator,
  CollapsibleTrigger,
} from '@atom63/ui-react'

const COSTS = [
  { amount: '€92.00', label: 'Linen, 4 metres' },
  { amount: '€18.50', label: 'Thread and buttons' },
  { amount: '€9.00', label: 'Delivery' },
]

export default function CollapsibleDemo() {
  return (
    <Collapsible
      className="w-full max-w-sm rounded-xl border border-border bg-background p-item"
      defaultOpen
    >
      <CollapsibleTrigger render={<Button className="w-full justify-between" variant="ghost" />}>
        Total €119.50
        <CollapsibleIndicator />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <dl className="m-0 grid grid-cols-1 gap-item px-3 py-item text-sm">
          {COSTS.map(({ amount, label }) => (
            <div className="flex justify-between gap-group" key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="m-0 tabular-nums">{amount}</dd>
            </div>
          ))}
        </dl>
      </CollapsibleContent>
    </Collapsible>
  )
}
