import { Slider, SliderValue } from '@atom63/ui-react'
import { useLayoutEffect, useRef } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

/**
 * Marks what Slider draws itself and takes no props for: the input the keyboard focuses inside the
 * thumb, or the thumb while a live drag holds it.
 */
function Volume({ mark, on }: { mark: string; on: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    ref.current?.querySelector(on)?.setAttribute(mark, '')
  }, [mark, on])
  return (
    <div className="w-full" ref={ref}>
      <Slider aria-label="Volume" defaultValue={60} />
    </div>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Slider aria-label="Volume" className="max-w-48" defaultValue={60}>
      <SliderValue />
    </Slider>
  ),
  anatomyZoom: 2,
  base: <Slider aria-label="Volume" defaultValue={60} />,
  states: {
    disabled: <Slider aria-label="Volume" defaultValue={60} disabled />,
    dragging: <Volume mark="data-dragging" on='[data-slot="slider-thumb"]' />,
    'focus-visible': <Volume mark="data-figure-target" on='[data-slot="slider-thumb"] input' />,
  },
}
