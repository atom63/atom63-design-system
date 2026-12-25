import { Steps, type StepsItem } from '@atom63/ui-react'

const PARCEL: StepsItem[] = [
  { label: 'Ordered', state: 'done' },
  { label: 'Packed', state: 'done' },
  { label: 'On its way', state: 'current' },
  { label: 'Delivered', state: 'todo' },
]

export default function StepsDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-section">
      <div className="grid gap-tight text-center">
        <h3 className="m-0 text-lg font-semibold">Arriving Thursday</h3>
        <p className="m-0 text-sm text-muted-foreground">Two books, from Harbour books in Oslo</p>
      </div>
      <Steps steps={PARCEL} variant="labelled" />
    </div>
  )
}
