import {
  ConnectedPanel,
  ConnectedPanelBody,
  ConnectedPanelContent,
  ConnectedPanelDescription,
  ConnectedPanelHeader,
  ConnectedPanelTitle,
  ConnectedPanelTrigger,
  Label,
  RadioGroupItem,
  RadioGroup,
} from '@atom63/ui-react'
import { ArrowDownUp } from 'lucide-react'
import { useState } from 'react'

const ORDERS = [
  { id: 'recent', label: 'Recently played' },
  { id: 'added', label: 'Date added' },
  { id: 'artist', label: 'Artist' },
]

export default function ConnectedPanelDemo() {
  const [order, setOrder] = useState('recent')

  return (
    <div className="min-h-60 w-full max-w-72">
      <ConnectedPanel collapsedWidth={232} defaultOpen expandedWidth="100%">
        <ConnectedPanelTrigger
          icon={<ArrowDownUp aria-hidden />}
          label="Sort"
          summary={ORDERS.find(({ id }) => id === order)?.label}
        />
        <ConnectedPanelContent>
          <ConnectedPanelHeader>
            <ConnectedPanelTitle>Sort your records</ConnectedPanelTitle>
            <ConnectedPanelDescription>All 214 albums on the shelf.</ConnectedPanelDescription>
          </ConnectedPanelHeader>
          <ConnectedPanelBody>
            <RadioGroup
              aria-label="Sort by"
              onValueChange={value => setOrder(String(value))}
              value={order}
            >
              {ORDERS.map(({ id, label }) => (
                <div className="flex items-center gap-item" key={id}>
                  <RadioGroupItem id={`sort-${id}`} value={id} />
                  <Label htmlFor={`sort-${id}`}>{label}</Label>
                </div>
              ))}
            </RadioGroup>
          </ConnectedPanelBody>
        </ConnectedPanelContent>
      </ConnectedPanel>
    </div>
  )
}
