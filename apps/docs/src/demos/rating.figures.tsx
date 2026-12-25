import { Rating } from '@atom63/ui-react'
import { useLayoutEffect, useRef } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

const keep = () => undefined

/** Marks the fourth star as the one under the pointer or the focus: Rating draws its own stars. */
function Stars({ disabled, value = 2 }: { disabled?: boolean; value?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const star = ref.current?.querySelectorAll('[data-slot="rating-item"]')[3]
    star?.setAttribute('data-figure-target', '')
  }, [])
  return (
    <div ref={ref}>
      <Rating disabled={disabled} label="Your rating" onValueChange={keep} value={value} />
    </div>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Rating label="Your rating" onValueChange={keep} value={4} />,
  anatomyZoom: 2,
  base: <Stars />,
  states: {
    checked: <Stars value={3} />,
    disabled: <Stars disabled value={4} />,
    'focus-visible': <Stars value={4} />,
    hover: <Stars />,
    'read-only': <Rating value={4.5} />,
  },
}
