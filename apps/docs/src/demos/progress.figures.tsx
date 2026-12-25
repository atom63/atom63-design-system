import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Upload({ value }: { value: number | null }) {
  return (
    <Progress value={value}>
      <div className="flex items-baseline justify-between gap-item">
        <ProgressLabel>Uploading</ProgressLabel>
        <ProgressValue tone="muted" />
      </div>
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Upload value={64} />,
  base: <Upload value={64} />,
  states: {
    complete: <Upload value={100} />,
    indeterminate: <Upload value={null} />,
  },
}
