import { Button } from '@atom63/ui-react'
import { ArrowUpDown, Bell, ListFilter } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  anatomy: (
    <div className="flex flex-wrap items-center justify-center gap-group">
      <Button loading>Publish</Button>
      <Button indicator={3} variant="outline">
        <Bell aria-hidden />
        Updates
      </Button>
    </div>
  ),
  anatomyZoom: 2,
  base: <Button>Publish</Button>,
  parts: { label: '.a63-Button:not([data-loading]) .a63-Button-label' },
  states: {
    disabled: <Button disabled>Publish</Button>,
    // The closed button beside it shows what "stays at full contrast" is measured against.
    expanded: (
      <div className="flex items-center gap-tight">
        <Button tone="muted" variant="ghost">
          <ListFilter aria-hidden />
          Filter
        </Button>
        <Button aria-expanded tone="muted" variant="ghost">
          <ArrowUpDown aria-hidden />
          Sort
        </Button>
      </div>
    ),
    loading: <Button loading>Publish</Button>,
  },
}
