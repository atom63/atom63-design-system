// Calendar has its own entry so the root entry does not load react-day-picker. DatePicker,
// which opens a Calendar, lives here for the same reason.
export { Calendar } from '../components/calendar'
export type { CalendarProps } from '../components/calendar'
export { DatePicker } from '../components/date-picker'
export type {
  DatePickerProps,
  DatePickerRangeProps,
  DatePickerSingleProps,
} from '../components/date-picker'
