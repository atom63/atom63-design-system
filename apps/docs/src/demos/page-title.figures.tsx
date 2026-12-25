import { Button, PageTitle, PageTitleBack } from '@atom63/ui-react'
import { Plus } from 'lucide-react'
import { useCallback } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

// The space left between the bar and the first row, in px.
const ROWS_GAP = 12

const title = (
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
)

const TITLE = <div className="isolate w-full max-w-sm">{title}</div>

/* A page scrolled until its large title has passed under the bar. */
function Scrolled() {
  const scrollToRows = useCallback((scroller: HTMLDivElement | null) => {
    const rows = scroller?.querySelector<HTMLElement>('[data-rows]')
    const bar = scroller?.querySelector('[data-slot="page-title-bar"]')
    if (!scroller || !rows || !bar) return
    // The page may lay the figure out after it mounts, so scroll whenever its rows get a size.
    const observer = new ResizeObserver(() => {
      scroller.scrollTop +=
        rows.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - ROWS_GAP
    })
    observer.observe(rows)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="isolate h-28 w-full max-w-sm overflow-hidden" ref={scrollToRows}>
      {title}
      <div className="grid gap-group px-(--a63-page-gutter) pb-24 text-sm" data-rows="">
        <span>Kyoto in autumn</span>
        <span>Lisbon with Ana</span>
      </div>
    </div>
  )
}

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
    collapsed: <Scrolled />,
  },
}
