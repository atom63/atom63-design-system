import { Button, PageTitle, PageTitleBack } from '@atom63/ui-react'
import { Plus } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const TITLE = (
  <div className="isolate w-full max-w-sm">
    <PageTitle
      back={<PageTitleBack href="#home">Home</PageTitleBack>}
      meta="3 this year"
      title="Trips"
      trailing={
        <Button aria-label="New trip" size="icon-sm" tone="muted" variant="ghost">
          <Plus aria-hidden />
        </Button>
      }
    />
  </div>
)

export const figures: ComponentFigures = {
  anatomy: TITLE,
  base: TITLE,
  parts: {
    // The bar draws it only once the page has scrolled.
    'bar-title': null,
    // The root is `display: contents`: the bar and the large title have the boxes.
    root: null,
  },
  stateLayout: 'pair',
  states: {
    // The title collapses as the page's own scroller passes it, which a still does not have.
    collapsed: null,
  },
}
