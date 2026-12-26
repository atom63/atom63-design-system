// Generated from the `contract` block of packages/design/components/form/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const formSlots = ['form-item', 'form-label', 'form-description', 'form-message'] as const
export const formStates = ['rest', 'invalid'] as const
export const formVisualArchetypes = ['field'] as const satisfies readonly VisualArchetypeId[]

export type FormSlot = (typeof formSlots)[number]
export type FormState = (typeof formStates)[number]
export type FormVisualArchetype = (typeof formVisualArchetypes)[number]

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
