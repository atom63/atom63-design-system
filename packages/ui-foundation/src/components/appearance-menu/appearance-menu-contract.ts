// Generated from the `contract` block of packages/design/components/appearance-menu/component.json
// (through packages/ui-foundation/contracts/components/appearance-menu.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The floating personalization flyout around AppearancePanel, and its trigger.

export const appearanceMenuSlots = ['appearance-menu-popover', 'appearance-menu-trigger'] as const
export const appearanceMenuVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type AppearanceMenuSlot = (typeof appearanceMenuSlots)[number]
export type AppearanceMenuVisualArchetype = (typeof appearanceMenuVisualArchetypes)[number]

export interface AppearanceMenuContract {
  slots: readonly AppearanceMenuSlot[]
  visualArchetypes: readonly AppearanceMenuVisualArchetype[]
}

export const appearanceMenuContract = {
  slots: appearanceMenuSlots,
  visualArchetypes: appearanceMenuVisualArchetypes,
} satisfies AppearanceMenuContract
