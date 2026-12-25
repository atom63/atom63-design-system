import { ScrollArea } from '@atom63/ui-react'
import { useEffect, useRef } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

const TOWNS = ['Coimbra', 'Aveiro', 'Braga', 'Porto', 'Évora', 'Faro', 'Guimarães', 'Viseu']

function Towns({ both, hovered }: { both?: boolean; hovered?: boolean }) {
  const area = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!hovered) return
    // The area reads the pointer itself, so a still sends it one.
    const point = () =>
      area.current?.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' })
      )
    const frame = requestAnimationFrame(point)
    return () => cancelAnimationFrame(frame)
  }, [hovered])

  return (
    <ScrollArea
      className="h-28 max-w-48 rounded-lg border border-border"
      orientation={both ? 'both' : 'vertical'}
      ref={area}
    >
      <ul
        className={[
          'm-0 grid list-none grid-cols-1 gap-item p-item text-sm',
          both ? 'w-72' : '',
        ].join(' ')}
      >
        {TOWNS.map(town => (
          <li key={town}>{both ? `${town}, leaves on the hour` : town}</li>
        ))}
      </ul>
    </ScrollArea>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Towns both hovered />,
  anatomyZoom: 2,
  base: <Towns />,
  states: {
    hover: <Towns hovered />,
    // The attribute lasts half a second after the last scroll, and looks as hover does.
    scrolling: null,
  },
}
