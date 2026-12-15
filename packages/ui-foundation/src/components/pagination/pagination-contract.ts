// Generated from the `contract` block of packages/design/components/pagination/component.json
// (through packages/ui-foundation/contracts/components/pagination.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const paginationStates = ['rest', 'current', 'disabled'] as const
export const paginationSlots = [
  'pagination',
  'pagination-content',
  'pagination-item',
  'pagination-link',
  'pagination-ellipsis',
] as const
export const paginationVisualArchetypes = ['action'] as const satisfies readonly VisualArchetypeId[]
export const paginationLinkSizes = ['xs', 'sm', 'md', 'icon-xs', 'icon-sm', 'icon'] as const

export type PaginationState = (typeof paginationStates)[number]
export type PaginationSlot = (typeof paginationSlots)[number]
export type PaginationVisualArchetype = (typeof paginationVisualArchetypes)[number]
export type PaginationLinkSize = (typeof paginationLinkSizes)[number]

export interface PaginationContract {
  defaultLinkSize: PaginationLinkSize
  linkSizes: readonly PaginationLinkSize[]
  slots: readonly PaginationSlot[]
  states: readonly PaginationState[]
  visualArchetypes: readonly PaginationVisualArchetype[]
}

export const paginationContract = {
  defaultLinkSize: 'icon',
  linkSizes: paginationLinkSizes,
  slots: paginationSlots,
  states: paginationStates,
  visualArchetypes: paginationVisualArchetypes,
} satisfies PaginationContract
