import { Badge, ScrollableList } from '@atom63/ui-react'
import { type ComponentProps, useEffect, useRef } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

const TOPICS = ['Sailing', 'Camping', 'Food', 'Painting', 'Hiking', 'Cycling']

type RowProps = Omit<ComponentProps<typeof ScrollableList>, 'children'> & {
  count?: number
  /** What happens to the row before it is drawn: a scroll to its end, or a press that drags it. */
  moved?: 'dragged' | 'end' | 'middle'
}

function Row({ count = TOPICS.length, moved, ...props }: RowProps) {
  const row = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const viewport = row.current?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]')
    if (!viewport || !moved) return
    const room = viewport.scrollWidth - viewport.clientWidth
    viewport.scrollLeft = moved === 'end' ? room : room / 2
    if (moved === 'dragged') {
      viewport.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 63 }))
    }
  }, [moved])

  return (
    <ScrollableList aria-label="Topics" className="w-full" ref={row} {...props}>
      {TOPICS.slice(0, count).map(topic => (
        <Badge key={topic} size="lg" variant="outline">
          {topic}
        </Badge>
      ))}
    </ScrollableList>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <div className="w-full max-w-xs">
      <Row draggable moved="middle" />
    </div>
  ),
  base: <Row count={2} />,
  states: {
    'can-scroll-end': <Row />,
    'can-scroll-start': <Row moved="end" />,
    disabled: <Row disabled />,
    dragging: <Row draggable moved="dragged" />,
  },
}
