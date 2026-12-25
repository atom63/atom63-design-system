import { DestinationIndicator, DestinationLink } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const GUIDE = (
  <DestinationLink href="https://system.atom63.io" kind="external" variant="inline">
    DNS guide
    <DestinationIndicator className="size-3.5" kind="external" />
  </DestinationLink>
)

export const figures: ComponentFigures = {
  anatomy: <p>{GUIDE}</p>,
  anatomyZoom: 2,
  parts: { indicator: '[data-slot="destination-indicator"]' },
  base: <p>Read the {GUIDE}</p>,
}
