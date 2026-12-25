import { Calendar } from '@atom63/ui-react/calendar'
import { useState } from 'react'

const DAY = 24 * 60 * 60 * 1000
const DATE = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' })

export default function CalendarDemo() {
  const [stay, setStay] = useState<{ from: Date | undefined; to?: Date } | undefined>({
    from: new Date(2027, 5, 9),
    to: new Date(2027, 5, 14),
  })
  const nights =
    stay?.from && stay.to ? Math.round((stay.to.getTime() - stay.from.getTime()) / DAY) : 0

  return (
    <div className="grid grid-cols-1 gap-group">
      <Calendar defaultMonth={stay?.from} mode="range" onSelect={setStay} selected={stay} />
      <p aria-live="polite" className="text-center text-sm text-muted-foreground">
        {stay?.from && stay.to && nights > 0
          ? `${DATE.formatRange(stay.from, stay.to)}, ${nights} ${nights === 1 ? 'night' : 'nights'}`
          : 'Pick your last day'}
      </p>
    </div>
  )
}
