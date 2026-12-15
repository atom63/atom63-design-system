// Generated from the `contract` block of packages/design/components/load-more-trigger/component.json
// (through packages/ui-foundation/contracts/components/load-more-trigger.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const loadMoreTriggerVariants = ['default', 'minimal', 'prominent'] as const
export const loadMoreTriggerStates = [
  'rest',
  'loading',
  'failed',
  'exhausted',
  'hidden',
  'custom',
] as const
export const loadMoreTriggerSlots = [
  'load-more-trigger',
  'load-more-trigger-message',
  'load-more-trigger-icon',
  'load-more-trigger-spinner',
  'load-more-trigger-action',
] as const
export const loadMoreTriggerVisualArchetypes = [
  'surface',
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type LoadMoreTriggerVariant = (typeof loadMoreTriggerVariants)[number]
export type LoadMoreTriggerState = (typeof loadMoreTriggerStates)[number]
export type LoadMoreTriggerSlot = (typeof loadMoreTriggerSlots)[number]
export type LoadMoreTriggerVisualArchetype = (typeof loadMoreTriggerVisualArchetypes)[number]

/** Earlier names of LoadMoreTriggerState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const loadMoreTriggerStateAliases = { idle: 'rest' } as const satisfies Record<
  string,
  LoadMoreTriggerState
>

/** @deprecated An earlier name of a value of LoadMoreTriggerState; use the value loadMoreTriggerStateAliases maps it to. */
export type LoadMoreTriggerStateAlias = keyof typeof loadMoreTriggerStateAliases

export interface LoadMoreTriggerContract {
  defaultVariant: LoadMoreTriggerVariant
  slots: readonly LoadMoreTriggerSlot[]
  states: readonly LoadMoreTriggerState[]
  variants: readonly LoadMoreTriggerVariant[]
  visualArchetypes: readonly LoadMoreTriggerVisualArchetype[]
}

export const loadMoreTriggerContract = {
  defaultVariant: 'default',
  slots: loadMoreTriggerSlots,
  states: loadMoreTriggerStates,
  variants: loadMoreTriggerVariants,
  visualArchetypes: loadMoreTriggerVisualArchetypes,
} satisfies LoadMoreTriggerContract
