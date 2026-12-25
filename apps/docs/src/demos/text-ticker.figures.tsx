import { TextTicker } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const LONG = 'Night Ferry, recorded live at the old grain hall'

const OVERFLOWING = (
  <TextTicker className="w-full max-w-48 text-sm" variant="marquee">
    {LONG}
  </TextTicker>
)

export const figures: ComponentFigures = {
  anatomy: (
    <TextTicker autoPlay className="w-full max-w-64 text-lg" variant="marquee">
      {LONG}
    </TextTicker>
  ),
  base: OVERFLOWING,
  parts: { toggle: '.a63-TextTicker-control' },
  states: {
    autoplay: (
      <TextTicker autoPlay className="w-full max-w-48 text-sm" variant="marquee">
        {LONG}
      </TextTicker>
    ),
    fits: (
      <TextTicker className="max-w-48 text-sm" variant="marquee">
        Night Ferry
      </TextTicker>
    ),
    overflowing: OVERFLOWING,
    'reduced-motion': null,
  },
}
