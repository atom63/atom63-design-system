// Generated from the `contract` block of packages/design/components/destination-link/component.json
// (through packages/ui-foundation/contracts/components/destination-link.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const destinationKinds = ['internal', 'external'] as const
export const destinationLinkVariants = ['plain', 'inline'] as const
export const destinationLinkTones = ['neutral', 'muted'] as const
export const destinationLinkStates = ['rest', 'hover', 'focus-visible'] as const
export const destinationLinkSlots = ['destination-link', 'destination-indicator'] as const
export const destinationLinkVisualArchetypes = [
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type DestinationKind = (typeof destinationKinds)[number]
export type DestinationLinkVariant = (typeof destinationLinkVariants)[number]
export type DestinationLinkTone = (typeof destinationLinkTones)[number]
export type DestinationLinkState = (typeof destinationLinkStates)[number]
export type DestinationLinkSlot = (typeof destinationLinkSlots)[number]
export type DestinationLinkVisualArchetype = (typeof destinationLinkVisualArchetypes)[number]

export interface DestinationLinkContract {
  defaultVariant: DestinationLinkVariant
  defaultTone: DestinationLinkTone
  variants: readonly DestinationLinkVariant[]
  tones: readonly DestinationLinkTone[]
  kinds: readonly DestinationKind[]
  slots: readonly DestinationLinkSlot[]
  states: readonly DestinationLinkState[]
  visualArchetypes: readonly DestinationLinkVisualArchetype[]
}

export const destinationLinkContract = {
  defaultVariant: 'plain',
  defaultTone: 'neutral',
  variants: destinationLinkVariants,
  tones: destinationLinkTones,
  kinds: destinationKinds,
  slots: destinationLinkSlots,
  states: destinationLinkStates,
  visualArchetypes: destinationLinkVisualArchetypes,
} satisfies DestinationLinkContract
