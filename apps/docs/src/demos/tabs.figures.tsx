import { Tabs, TabsList, TabsContent, TabsTrigger } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Set({ disabled, value = 'day' }: { disabled?: boolean; value?: string }) {
  return (
    <Tabs defaultValue={value}>
      <TabsList aria-label="Calendar">
        <TabsTrigger value="day">Day</TabsTrigger>
        <TabsTrigger data-figure-target="" disabled={disabled} value="week">
          Week
        </TabsTrigger>
        <TabsTrigger value="month">Month</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Tabs className="w-full max-w-xs" defaultValue="details">
      <TabsList aria-label="Booking">
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="guests">Guests</TabsTrigger>
        <TabsTrigger value="receipt">Receipt</TabsTrigger>
      </TabsList>
      <TabsContent className="pt-group text-sm text-muted-foreground" value="details">
        Two nights at Casa Verde, with breakfast. Check in from 3 pm on Friday.
      </TabsContent>
    </Tabs>
  ),
  base: <Set />,
  parts: { indicator: '[data-slot="tab-indicator"]', root: '[data-slot="tabs"]' },
  states: { disabled: <Set disabled />, selected: <Set value="week" /> },
}
