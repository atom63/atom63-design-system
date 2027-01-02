'use client'

import { type DatePickerSize, datePickerContract } from '@atom63/ui-foundation'
import { CalendarIcon } from 'lucide-react'
import * as React from 'react'
import type { DateRange } from 'react-day-picker'

import { useUILabels } from '../../labels'
import { cn } from '../../lib/cn'
import { Calendar, type CalendarProps } from '../calendar/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover'
import { selectTriggerRecipe } from '../select/select'

/*
 * DatePicker — a field that shows the chosen date, or range, and opens a Calendar
 * in a Popover. The field is Select's trigger (`.a63-Select-trigger`, value,
 * placeholder and icon), so a date sits in a form beside selects and inputs with
 * the same edge, height, focus ring and danger state; the plate is Popover's at
 * width="content", hugging the calendar. It has no stylesheet of its own. Choosing a day closes the calendar and
 * returns focus to the field; a range closes once both ends are chosen.
 *
 * It lives in the `@atom63/ui-react/calendar` entry with Calendar, so the root
 * entry does not load react-day-picker.
 */

type CalendarRest = Omit<
  CalendarProps,
  'mode' | 'selected' | 'onSelect' | 'required' | 'defaultMonth' | 'disabled'
>

interface DatePickerBaseProps {
  /** Names the field for assistive technology when no `<label>` points at its `id`. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-invalid'?: React.AriaAttributes['aria-invalid']
  /** Props for the Calendar inside, such as `disabled` days or `captionLayout`. */
  calendarProps?: CalendarRest & { disabled?: CalendarProps['disabled'] }
  className?: string
  defaultOpen?: boolean
  disabled?: boolean
  /** Writes the date out. Defaults to the locale's medium date style ("Dec 15, 2026"). */
  formatDate?: (date: Date) => string
  id?: string
  /** Draws the danger edge and sets `aria-invalid`, as `SelectTrigger`'s `invalid` does. */
  invalid?: boolean
  /** The locale for the written date, such as `zh-CN`. Defaults to the reader's. */
  locale?: string
  /** Submits the date with a form as ISO 8601 (`2026-12-15`, a range as `2026-12-01/2026-12-09`). */
  name?: string
  onOpenChange?: (open: boolean) => void
  open?: boolean
  /** Shown while nothing is chosen. Defaults to the `pickDate` / `pickDates` UI label. */
  placeholder?: string
  size?: DatePickerSize
}

export interface DatePickerSingleProps extends DatePickerBaseProps {
  mode?: 'single'
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date | null) => void
}

export interface DatePickerRangeProps extends DatePickerBaseProps {
  mode: 'range'
  value?: DateRange | null
  defaultValue?: DateRange | null
  onValueChange?: (value: DateRange | null) => void
}

export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps

function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined
): [T, (next: T) => void] {
  const [own, setOwn] = React.useState(defaultValue)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set]
}

function writeDate(date: Date, locale: string | undefined, formatDate?: (date: Date) => string) {
  return formatDate
    ? formatDate(date)
    : new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
}

function writeRange(
  range: DateRange,
  locale: string | undefined,
  formatDate?: (date: Date) => string
): string {
  const { from, to } = range
  if (!from) return ''
  if (!to) return `${writeDate(from, locale, formatDate)} –`
  if (formatDate) return `${formatDate(from)} – ${formatDate(to)}`
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).formatRange(from, to)
}

/** The local calendar date as ISO 8601 (YYYY-MM-DD), for a form value. */
function isoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function DatePicker(props: DatePickerProps): React.ReactElement {
  const {
    'aria-invalid': ariaInvalid,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    calendarProps,
    className,
    defaultOpen = false,
    disabled = false,
    formatDate,
    id,
    invalid = false,
    locale,
    name,
    onOpenChange,
    open: openProp,
    placeholder,
    size = datePickerContract.defaultSize,
  } = props
  const labels = useUILabels()
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === 'true'

  // One state for either mode: the union is narrowed where it is read.
  const [single, setSingle] = useControllable<Date | null>(
    props.mode === 'range' ? undefined : props.value,
    props.mode === 'range' ? null : (props.defaultValue ?? null),
    props.mode === 'range' ? undefined : props.onValueChange
  )
  const [range, setRange] = useControllable<DateRange | null>(
    props.mode === 'range' ? props.value : undefined,
    props.mode === 'range' ? (props.defaultValue ?? null) : null,
    props.mode === 'range' ? props.onValueChange : undefined
  )

  const written =
    props.mode === 'range'
      ? range
        ? writeRange(range, locale, formatDate)
        : ''
      : single
        ? writeDate(single, locale, formatDate)
        : ''
  const formValue =
    props.mode === 'range'
      ? range?.from || range?.to
        ? [range.from, range.to].map(date => (date ? isoDate(date) : '')).join('/')
        : ''
      : single
        ? isoDate(single)
        : ''
  const month = props.mode === 'range' ? range?.from : (single ?? undefined)
  // The field is named by its label followed by what it shows ("Start date, Dec 15, 2026"), so the
  // visible text is always part of the name (WCAG 2.5.3) and a reader hears the value with the
  // label. An `aria-label` is held in a hidden element for that; the calendar's dialog takes the
  // label alone.
  const ownId = React.useId()
  const labelId = `${ownId}-label`
  const valueId = `${ownId}-value`
  const labelIds = ariaLabelledBy ?? (ariaLabel ? labelId : undefined)
  // Opening moves focus to the calendar's day in the tab order (the chosen day, else today), as
  // the APG date picker dialog does, not to the month buttons that come first.
  const popupRef = React.useRef<HTMLDivElement>(null)
  const focusDay = () =>
    popupRef.current?.querySelector<HTMLElement>('.a63-Calendar-day-button[tabindex="0"]') ?? true
  // Range mode: the first press after opening starts a new range, whatever was chosen before, and
  // the second ends it and closes. The start is kept here as well as reported, so a caller that
  // ignores a range with one end still gets the new one.
  const [rangeStart, setRangeStart] = React.useState<Date | null>(null)
  // A range left half done is dropped on every close, also one the caller makes through `open`.
  if (!open && rangeStart) setRangeStart(null)

  const calendar =
    props.mode === 'range' ? (
      <Calendar
        {...calendarProps}
        className={cn('a63-DatePicker-calendar', calendarProps?.className)}
        data-slot="date-picker-calendar"
        defaultMonth={month}
        mode="range"
        onSelect={(next, day) => {
          const chosen = rangeStart ? next : { from: day, to: undefined }
          setRange(chosen ?? null)
          const done = Boolean(chosen?.from && chosen.to)
          setRangeStart(done ? null : (chosen?.from ?? null))
          if (done) setOpen(false)
        }}
        selected={rangeStart ? { from: rangeStart, to: undefined } : (range ?? undefined)}
      />
    ) : (
      <Calendar
        {...calendarProps}
        className={cn('a63-DatePicker-calendar', calendarProps?.className)}
        data-slot="date-picker-calendar"
        defaultMonth={month}
        mode="single"
        onSelect={next => {
          setSingle(next ?? null)
          setOpen(false)
        }}
        selected={single ?? undefined}
      />
    )

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        aria-invalid={isInvalid ? true : undefined}
        aria-labelledby={labelIds ? `${labelIds} ${valueId}` : undefined}
        className={cn(selectTriggerRecipe.trigger, 'a63-DatePicker-trigger', className)}
        data-invalid={isInvalid ? '' : undefined}
        data-mode={props.mode ?? datePickerContract.defaultMode}
        data-size={size}
        data-slot="date-picker-trigger"
        data-variant="default"
        disabled={disabled}
        id={id}
      >
        <span
          className={cn(selectTriggerRecipe.value, 'a63-DatePicker-value')}
          data-placeholder={written ? undefined : ''}
          data-slot="date-picker-value"
          id={valueId}
        >
          {written || placeholder || (props.mode === 'range' ? labels.pickDates : labels.pickDate)}
        </span>
        <span aria-hidden="true" className={selectTriggerRecipe.icon} data-slot="date-picker-icon">
          <CalendarIcon />
        </span>
      </PopoverTrigger>
      {ariaLabel && !ariaLabelledBy ? (
        <span hidden id={labelId}>
          {ariaLabel}
        </span>
      ) : null}
      {name ? <input name={name} type="hidden" value={formValue} /> : null}
      <PopoverContent
        align="start"
        aria-label={
          labelIds ? undefined : props.mode === 'range' ? labels.pickDates : labels.pickDate
        }
        aria-labelledby={labelIds}
        data-slot="date-picker-popup"
        initialFocus={focusDay}
        ref={popupRef}
        width="content"
      >
        {calendar}
      </PopoverContent>
    </Popover>
  )
}
