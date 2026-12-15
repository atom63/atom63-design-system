// Generated from the `contract` block of packages/design/components/calendar/component.json
// (through packages/ui-foundation/contracts/components/calendar.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const calendarSelectionModes = ['single', 'multiple', 'range'] as const
export const calendarSlots = [
  'calendar',
  'calendar-months',
  'calendar-month',
  'calendar-month-caption',
  'calendar-caption-label',
  'calendar-nav',
  'calendar-nav-button',
  'calendar-chevron',
  'calendar-dropdowns',
  'calendar-dropdown-root',
  'calendar-dropdown',
  'calendar-weekday',
  'calendar-week-number',
  'calendar-day',
  'calendar-day-button',
] as const
export const calendarStates = [
  'rest',
  'hover',
  'focus-visible',
  'today',
  'selected',
  'range-start',
  'range-middle',
  'range-end',
  'outside',
  'disabled',
] as const
export const calendarVisualArchetypes = [
  'surface',
  'action',
  'choice',
] as const satisfies readonly VisualArchetypeId[]

export type CalendarSelectionMode = (typeof calendarSelectionModes)[number]
export type CalendarSlot = (typeof calendarSlots)[number]
export type CalendarState = (typeof calendarStates)[number]
export type CalendarVisualArchetype = (typeof calendarVisualArchetypes)[number]

export interface CalendarContract {
  defaultSelectionMode: CalendarSelectionMode
  selectionModes: readonly CalendarSelectionMode[]
  slots: readonly CalendarSlot[]
  states: readonly CalendarState[]
  visualArchetypes: readonly CalendarVisualArchetype[]
}

export const calendarContract = {
  defaultSelectionMode: 'single',
  selectionModes: calendarSelectionModes,
  slots: calendarSlots,
  states: calendarStates,
  visualArchetypes: calendarVisualArchetypes,
} satisfies CalendarContract
