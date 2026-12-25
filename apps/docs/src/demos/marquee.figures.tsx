import { Badge, Marquee } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Cities({ paused }: { paused?: boolean }) {
  return (
    <Marquee aria-label="Cities" className="w-full" gap="0.5rem" paused={paused}>
      {['Oslo', 'Lisbon', 'Kyoto', 'Accra', 'Lima'].map(city => (
        <Badge key={city} variant="secondary">
          {city}
        </Badge>
      ))}
    </Marquee>
  )
}

export const figures: ComponentFigures = {
  base: <Cities />,
  states: {
    paused: <Cities paused />,
    'reduced-motion': null,
  },
}
