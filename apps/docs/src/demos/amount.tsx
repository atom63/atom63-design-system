import { Amount, Button } from '@atom63/ui-react'

export default function AmountDemo() {
  return (
    <div className="grid grid-cols-1 justify-items-center gap-section">
      <div className="grid grid-cols-1 justify-items-center gap-tight text-center">
        <p className="text-sm text-muted-foreground">Everyday account</p>
        <Amount currency="USD" locale="en-US" size="lg" value={4218.6} />
        <p className="text-sm text-muted-foreground">$320.00 arrives on Friday</p>
      </div>
      <div className="flex gap-item">
        <Button>Send</Button>
        <Button variant="secondary">Add money</Button>
      </div>
    </div>
  )
}
