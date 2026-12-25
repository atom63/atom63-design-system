import { PropertyRow, Slider, Switch } from '@atom63/ui-react'
import { useState } from 'react'

export default function PropertyRowDemo() {
  const [opacity, setOpacity] = useState(80)
  const [radius, setRadius] = useState(24)

  return (
    <div className="grid w-full max-w-xs grid-cols-1 gap-group">
      <PropertyRow label="Opacity" value={`${opacity}%`}>
        <Slider aria-label="Opacity" onValueChange={setOpacity} value={opacity} />
      </PropertyRow>
      <PropertyRow label="Corner radius" value={`${radius} px`}>
        <Slider aria-label="Corner radius" max={64} onValueChange={setRadius} value={radius} />
      </PropertyRow>
      <PropertyRow label="Clip content" labelFor="clip-content" orientation="horizontal">
        <span className="flex justify-end">
          <Switch defaultChecked id="clip-content" />
        </span>
      </PropertyRow>
    </div>
  )
}
