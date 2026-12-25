import { ToggleGroup, ToggleGroupItem } from '@atom63/ui-react'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function ToggleGroupDemo() {
  return (
    <div className="grid grid-cols-1 gap-group">
      <div className="flex items-baseline justify-between gap-group">
        <p className="text-sm font-medium" id="watering-days">
          Water the plants
        </p>
        <p className="text-sm text-muted-foreground tabular-nums">8:00</p>
      </div>
      <ToggleGroup
        aria-labelledby="watering-days"
        defaultValue={['Monday', 'Wednesday', 'Saturday']}
        multiple
      >
        {DAYS.map(day => (
          <ToggleGroupItem aria-label={day} key={day} value={day}>
            {day.charAt(0)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
