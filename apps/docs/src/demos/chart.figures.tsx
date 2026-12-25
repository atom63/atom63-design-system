import { Chart, type ChartProps } from '@atom63/ui-react/chart'
import { useEffect, useRef } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Energy({ picked, ...props }: Partial<ChartProps> & { picked?: boolean }) {
  const stage = useRef<HTMLDivElement>(null)
  // A category is picked by the pointer or the arrow keys, so a pointer rests on one here, and comes
  // back after a press elsewhere on the page, which clears it.
  useEffect(() => {
    if (!picked) return
    let frame = 0
    const pick = () => {
      frame = requestAnimationFrame(() => {
        const plot = stage.current?.querySelector('[data-slot="chart-plot"]')
        const box = plot?.getBoundingClientRect()
        if (!plot || !box) return
        const clientX = box.left + box.width * 0.3
        plot.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX }))
      })
    }
    pick()
    document.addEventListener('pointerdown', pick)
    return () => {
      document.removeEventListener('pointerdown', pick)
      cancelAnimationFrame(frame)
    }
  }, [picked])

  return (
    <div className="w-full" ref={stage}>
      <Chart
        categories={['Apr', 'May', 'Jun', 'Jul']}
        categoryLabel="Month"
        label="Solar energy made and used"
        series={[
          { label: 'Made', values: [374, 486, 548, 562] },
          { label: 'Used', values: [312, 284, 266, 298] },
        ]}
        size="sm"
        type="area"
        {...props}
      />
    </div>
  )
}

export const figures: ComponentFigures = {
  // Bars and lines never share a chart, so the figure holds one of each.
  anatomy: (
    <div className="grid w-full grid-cols-1 gap-section">
      <Energy picked size="md" table="toggle" />
      <Energy picked type="bar" />
      <Energy categories={[]} labels={{ empty: 'No readings yet' }} legend={false} series={[]} />
    </div>
  ),
  base: <Energy />,
  parts: {
    bar: '.a63-Chart-marks .a63-Chart-bar',
    line: '.a63-Chart-marks .a63-Chart-line',
    // The same numbers for a screen reader, hidden until the button shows them.
    table: null,
    'table-toggle': '.a63-Chart-table-toggle',
  },
  stateLayout: 'pair',
  states: {
    current: <Energy picked />,
    empty: <Energy categories={[]} labels={{ empty: 'No readings yet' }} series={[]} />,
  },
}
