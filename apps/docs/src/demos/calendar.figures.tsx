import { Calendar, type CalendarProps } from '@atom63/ui-react/calendar'
import type { ComponentProps } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

/** August 2027 starts on a Sunday, so its second week is all one month. */
const august = (date: number) => new Date(2027, 7, date)
const TARGET = 11

type DayButtonProps = ComponentProps<
  NonNullable<NonNullable<CalendarProps['components']>['DayButton']>
>

function DayButton({ day, modifiers: _, ...props }: DayButtonProps) {
  const isTarget = day.date.getDate() === TARGET && !day.outside
  return <button type="button" {...props} data-figure-target={isTarget ? '' : undefined} />
}

/** Three weeks without the month's bar, so the state of one date is the largest thing in the tile. */
const WEEKS = {
  className: '[&_tbody_tr:nth-child(n+4)]:hidden',
  classNames: { month_caption: 'hidden' },
  components: { DayButton },
  defaultMonth: august(1),
  hideNavigation: true,
  today: new Date(2027, 0, 1),
} satisfies Partial<CalendarProps>

function Range({ from, to }: { from: number; to: number }) {
  return <Calendar {...WEEKS} mode="range" selected={{ from: august(from), to: august(to) }} />
}

export const figures: ComponentFigures = {
  anatomy: (
    <Calendar
      captionLayout="dropdown"
      defaultMonth={august(1)}
      endMonth={new Date(2028, 11)}
      mode="single"
      selected={august(TARGET)}
      showWeekNumber
      startMonth={new Date(2026, 0)}
      today={august(17)}
    />
  ),
  base: <Calendar {...WEEKS} />,
  parts: {
    dropdown: '.a63-Calendar-dropdown',
    month: '.a63-Calendar-month',
    'month-caption': '.a63-Calendar-month-caption',
    months: '.a63-Calendar-months',
    nav: '.a63-Calendar-nav',
    'week-number': '.a63-Calendar-week-number',
  },
  stateLayout: 'pair',
  states: {
    disabled: <Calendar {...WEEKS} disabled={{ before: august(TARGET) }} />,
    outside: <Calendar {...WEEKS} defaultMonth={new Date(2027, 8, 1)} />,
    'range-end': <Range from={5} to={TARGET} />,
    'range-middle': <Range from={3} to={19} />,
    'range-start': <Range from={TARGET} to={17} />,
    selected: <Calendar {...WEEKS} mode="single" selected={august(TARGET)} />,
    today: <Calendar {...WEEKS} today={august(TARGET)} />,
  },
}
