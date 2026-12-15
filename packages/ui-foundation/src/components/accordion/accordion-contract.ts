// Generated from the `contract` block of packages/design/components/accordion/component.json
// (through packages/ui-foundation/contracts/components/accordion.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { A11yPatternBinding } from '../../a11y/types'
import type { VisualArchetypeId } from '../../visual-archetypes'

export const accordionIconVariants = ['chevron', 'plus-minus'] as const
export const accordionStates = ['closed', 'hover', 'open', 'focus-visible', 'disabled'] as const
export const accordionSlots = [
  'accordion',
  'accordion-item',
  'accordion-trigger',
  'accordion-indicator',
  'accordion-content',
  'accordion-content-inner',
] as const
export const accordionVisualArchetypes = [
  'surface',
  'trigger',
] as const satisfies readonly VisualArchetypeId[]

export type AccordionIconVariant = (typeof accordionIconVariants)[number]
export type AccordionState = (typeof accordionStates)[number]
export type AccordionSlot = (typeof accordionSlots)[number]
export type AccordionVisualArchetype = (typeof accordionVisualArchetypes)[number]

/** Earlier names of AccordionState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const accordionStateAliases = { focusVisible: 'focus-visible' } as const satisfies Record<
  string,
  AccordionState
>

/** @deprecated An earlier name of a value of AccordionState; use the value accordionStateAliases maps it to. */
export type AccordionStateAlias = keyof typeof accordionStateAliases

export interface AccordionContract {
  /** The WAI-ARIA APG pattern the component implements. */
  accessibility: A11yPatternBinding
  defaultIconVariant: AccordionIconVariant
  iconVariants: readonly AccordionIconVariant[]
  slots: readonly AccordionSlot[]
  states: readonly AccordionState[]
  visualArchetypes: readonly AccordionVisualArchetype[]
}

export const accordionContract = {
  accessibility: { pattern: 'accordion', options: { collapse: 'collapsible', expand: 'single' } },
  defaultIconVariant: 'chevron',
  iconVariants: accordionIconVariants,
  slots: accordionSlots,
  states: accordionStates,
  visualArchetypes: accordionVisualArchetypes,
} satisfies AccordionContract
