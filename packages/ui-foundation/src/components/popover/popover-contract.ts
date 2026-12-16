// Generated from the `contract` block of packages/design/components/popover/component.json
// (through packages/ui-foundation/contracts/components/popover.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const popoverWidths = ['reading', 'content'] as const
export const popoverStates = ['closed', 'open', 'starting', 'ending'] as const
export const popoverSlots = [
  'popover',
  'popover-trigger',
  'popover-anchor',
  'popover-portal',
  'popover-positioner',
  'popover-content',
  'popover-close',
  'popover-header',
  'popover-title',
  'popover-description',
] as const
export const popoverVisualArchetypes = [
  'trigger',
  'overlay',
  'surface',
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type PopoverWidth = (typeof popoverWidths)[number]
export type PopoverState = (typeof popoverStates)[number]
export type PopoverSlot = (typeof popoverSlots)[number]
export type PopoverVisualArchetype = (typeof popoverVisualArchetypes)[number]

export interface PopoverContract {
  defaultWidth: PopoverWidth
  widths: readonly PopoverWidth[]
  slots: readonly PopoverSlot[]
  states: readonly PopoverState[]
  visualArchetypes: readonly PopoverVisualArchetype[]
}

export const popoverContract = {
  defaultWidth: 'reading',
  widths: popoverWidths,
  slots: popoverSlots,
  states: popoverStates,
  visualArchetypes: popoverVisualArchetypes,
} satisfies PopoverContract
