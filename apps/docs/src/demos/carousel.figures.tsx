import {
  Carousel,
  CarouselContent,
  CarouselDots,
  type CarouselDotsProps,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@atom63/ui-react'
import { useEffect, useRef } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

const SCENES = [
  { ridges: 'fill-category-indigo', sky: 'fill-category-indigo-subtle' },
  { ridges: 'fill-category-teal', sky: 'fill-category-teal-subtle' },
  { ridges: 'fill-category-rose', sky: 'fill-category-rose-subtle' },
]

function Photos({
  controls = true,
  dotShape,
  dots = true,
  peek,
  pointer,
  start = 1,
}: {
  controls?: boolean
  dotShape?: CarouselDotsProps['shape']
  dots?: boolean
  /** Lets the edge of the next slide show. */
  peek?: boolean
  /** Rests a pointer over the slides. */
  pointer?: boolean
  start?: number
}) {
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!pointer) return
    const frame = requestAnimationFrame(() => {
      const carousel = stage.current?.querySelector('.a63-Carousel')
      const box = carousel?.getBoundingClientRect()
      if (!carousel || !box) return
      carousel.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          clientX: box.left + box.width * 0.72,
          clientY: box.top + box.height * 0.42,
        })
      )
    })
    return () => cancelAnimationFrame(frame)
  }, [pointer])

  return (
    <div className="w-full" ref={stage}>
      <Carousel aria-label="Photos" cursorIndicator={pointer} opts={{ startIndex: start }}>
        <CarouselContent>
          {SCENES.map(({ ridges, sky }) => (
            <CarouselItem className={peek ? 'basis-5/6' : undefined} key={sky}>
              <svg aria-hidden className="w-full rounded-lg" viewBox="0 0 480 270">
                <rect className={sky} height="270" width="480" />
                <circle className="fill-category-amber" cx="356" cy="84" r="24" />
                <g className={ridges}>
                  <path d="M0 170 92 94l54 42 108-104 82 94 46-30 98 78v96H0z" opacity="0.25" />
                  <path d="M0 214 112 132l70 54 78-46 98 64 122-54v120H0z" opacity="0.45" />
                  <path d="M0 252c94-46 162-46 252-18s158 10 228-22v58H0z" opacity="0.8" />
                </g>
              </svg>
            </CarouselItem>
          ))}
        </CarouselContent>
        {controls ? (
          <>
            <CarouselPrevious />
            <CarouselNext />
          </>
        ) : null}
        {dots ? <CarouselDots shape={dotShape} /> : null}
      </Carousel>
    </div>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <div className="grid w-full grid-cols-1 gap-group">
      <Photos />
      <Photos controls={false} dots={false} pointer />
    </div>
  ),
  base: <Photos />,
  // The slide in view; the first one has scrolled out.
  parts: { item: '.a63-Carousel-item:nth-child(2)' },
  stateLayout: 'pair',
  states: {
    'can-scroll': <Photos dots={false} peek start={0} />,
    current: <Photos controls={false} dotShape="pill" />,
    'cursor-active': <Photos controls={false} dots={false} pointer />,
    disabled: <Photos start={0} />,
    rest: <Photos controls={false} />,
  },
}
