import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '@atom63/ui-react'

const UPLOADS = [
  { name: 'Harbour, take 3.mov', status: null, value: 64 },
  { name: 'Interview audio.wav', status: 'Done', value: 100 },
  { name: 'Location stills', status: 'Preparing', value: null },
]

export default function ProgressDemo() {
  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-section">
      {UPLOADS.map(({ name, status, value }) => (
        <Progress key={name} value={value}>
          <div className="flex items-baseline justify-between gap-group">
            <ProgressLabel className="min-w-0 truncate">{name}</ProgressLabel>
            <ProgressValue tone="muted">{formatted => status ?? formatted}</ProgressValue>
          </div>
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
      ))}
    </div>
  )
}
