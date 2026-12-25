import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const STORAGE = (
  <Meter aria-valuetext="38 of 50 GB" max={50} value={38}>
    <div className="flex items-baseline justify-between gap-item">
      <MeterLabel>Storage</MeterLabel>
      <MeterValue tone="muted">{() => '38 of 50 GB'}</MeterValue>
    </div>
    <MeterTrack>
      <MeterIndicator />
    </MeterTrack>
  </Meter>
)

export const figures: ComponentFigures = {
  anatomy: STORAGE,
  base: STORAGE,
}
