import { Slider } from '@atom63/ui-react'
import { type CSSProperties, useId, useState } from 'react'

function Adjustment({
  label,
  onChange,
  value,
}: {
  label: string
  onChange: (value: number) => void
  value: number
}) {
  const id = useId()
  return (
    <div className="grid grid-cols-1 gap-item">
      <div className="flex items-baseline justify-between gap-group text-sm">
        <span id={id}>{label}</span>
        <span className="text-muted-foreground tabular-nums">{value}%</span>
      </div>
      <Slider aria-labelledby={id} max={150} min={50} onValueChange={onChange} value={value} />
    </div>
  )
}

export default function SliderDemo() {
  const [brightness, setBrightness] = useState(105)
  const [colour, setColour] = useState(80)
  const look = { '--look': `brightness(${brightness}%) saturate(${colour}%)` } as CSSProperties
  return (
    <div className="grid w-full max-w-xs grid-cols-1 gap-section">
      <svg
        aria-label="Sun going down behind the hills"
        className="w-full rounded-lg [filter:var(--look)]"
        role="img"
        style={look}
        viewBox="0 0 320 128"
      >
        <rect className="fill-category-violet" height="128" width="320" />
        <circle className="fill-category-amber" cx="214" cy="60" r="26" />
        <path className="fill-category-indigo" d="M0 74c60-34 104 10 164-6s96-26 156 4v56H0z" />
        <path className="fill-category-blue" d="M0 104c70-30 120 10 190-4s90-10 130 2v26H0z" />
      </svg>
      <div className="grid grid-cols-1 gap-group">
        <Adjustment label="Brightness" onChange={setBrightness} value={brightness} />
        <Adjustment label="Colour" onChange={setColour} value={colour} />
      </div>
    </div>
  )
}
