// Generated from the `contract` block of packages/design/components/form/component.json
// (through packages/ui-foundation/contracts/components/form.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const formSlots = ['form-item', 'form-label', 'form-description', 'form-message'] as const
export const formStates = ['rest', 'invalid'] as const
export const formVisualArchetypes = ['field'] as const satisfies readonly VisualArchetypeId[]

export type FormSlot = (typeof formSlots)[number]
export type FormState = (typeof formStates)[number]
export type FormVisualArchetype = (typeof formVisualArchetypes)[number]

/** Earlier names of FormState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const formStateAliases = { default: 'rest' } as const satisfies Record<string, FormState>

/** @deprecated An earlier name of a value of FormState; use the value formStateAliases maps it to. */
export type FormStateAlias = keyof typeof formStateAliases

export interface FormContract {
  slots: readonly FormSlot[]
  states: readonly FormState[]
  visualArchetypes: readonly FormVisualArchetype[]
}

export const formContract = {
  slots: formSlots,
  states: formStates,
  visualArchetypes: formVisualArchetypes,
} satisfies FormContract
