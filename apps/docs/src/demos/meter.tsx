import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from '@atom63/ui-react'

const QUOTAS = [
  { label: 'Storage', max: 50, text: '38 of 50 GB', value: 38 },
  { label: 'Seats', max: 12, text: '5 of 12', value: 5 },
  { label: 'Exports this month', max: 200, text: '184 of 200', value: 184 },
]

export default function MeterDemo() {
  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-section">
      {QUOTAS.map(({ label, max, text, value }) => (
        <Meter aria-valuetext={text} key={label} max={max} value={value}>
          <div className="flex items-baseline justify-between gap-group">
            <MeterLabel>{label}</MeterLabel>
            <MeterValue tone="muted">{() => text}</MeterValue>
          </div>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      ))}
    </div>
  )
}
