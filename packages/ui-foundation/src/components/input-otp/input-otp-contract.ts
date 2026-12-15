// Generated from the `contract` block of packages/design/components/input-otp/component.json
// (through packages/ui-foundation/contracts/components/input-otp.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const inputOTPStates = ['rest', 'current', 'disabled', 'invalid'] as const
export const inputOTPSlots = [
  'input-otp',
  'input-otp-group',
  'input-otp-slot',
  'input-otp-separator',
] as const
export const inputOTPVisualArchetypes = ['field'] as const satisfies readonly VisualArchetypeId[]

export type InputOTPState = (typeof inputOTPStates)[number]
export type InputOTPSlot = (typeof inputOTPSlots)[number]
export type InputOTPVisualArchetype = (typeof inputOTPVisualArchetypes)[number]

/** Earlier names of InputOTPState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const inputOTPStateAliases = { active: 'current' } as const satisfies Record<
  string,
  InputOTPState
>

/** @deprecated An earlier name of a value of InputOTPState; use the value inputOTPStateAliases maps it to. */
export type InputOTPStateAlias = keyof typeof inputOTPStateAliases

export interface InputOTPContract {
  slots: readonly InputOTPSlot[]
  states: readonly InputOTPState[]
  visualArchetypes: readonly InputOTPVisualArchetype[]
}

export const inputOTPContract = {
  slots: inputOTPSlots,
  states: inputOTPStates,
  visualArchetypes: inputOTPVisualArchetypes,
} satisfies InputOTPContract
