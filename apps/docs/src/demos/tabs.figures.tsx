import { Tabs, TabsList, TabsPanel, TabsTab } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Set({ disabled, value = 'day' }: { disabled?: boolean; value?: string }) {
  return (
    <Tabs defaultValue={value}>
      <TabsList aria-label="Calendar">
        <TabsTab value="day">Day</TabsTab>
        <TabsTab data-figure-target="" disabled={disabled} value="week">
          Week
        </TabsTab>
        <TabsTab value="month">Month</TabsTab>
      </TabsList>
    </Tabs>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Tabs className="w-full max-w-xs" defaultValue="details">
      <TabsList aria-label="Booking">
        <TabsTab value="details">Details</TabsTab>
        <TabsTab value="guests">Guests</TabsTab>
        <TabsTab value="receipt">Receipt</TabsTab>
      </TabsList>
      <TabsPanel className="pt-group text-sm text-muted-foreground" value="details">
        Two nights at Casa Verde, with breakfast. Check in from 3 pm on Friday.
      </TabsPanel>
    </Tabs>
  ),
  base: <Set />,
  parts: { indicator: '[data-slot="tab-indicator"]', root: '[data-slot="tabs"]' },
  states: { disabled: <Set disabled />, selected: <Set value="week" /> },
}
