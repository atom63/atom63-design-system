// Generated from the `contract` block of packages/design/components/chat-status/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// One line that says where an assistant's work stands. A ChatStatus names the work and counts its
// seconds while working, and says why in every other status, with room for one action.

export const chatStatusStatuses = ['working', 'waiting', 'stopped', 'error', 'blocked'] as const
export const chatStatusSizes = ['sm', 'md'] as const
export const chatStatusSlots = [
  'chat-status',
  'chat-status-icon',
  'chat-status-label',
  'chat-status-elapsed',
  'chat-status-action',
] as const
export const chatStatusStates = ['rest', 'reduced-motion'] as const
export const chatStatusVisualArchetypes = ['marker'] as const satisfies readonly VisualArchetypeId[]

export type ChatStatusStatus = (typeof chatStatusStatuses)[number]
export type ChatStatusSize = (typeof chatStatusSizes)[number]
export type ChatStatusSlot = (typeof chatStatusSlots)[number]
export type ChatStatusState = (typeof chatStatusStates)[number]
export type ChatStatusVisualArchetype = (typeof chatStatusVisualArchetypes)[number]

export interface ChatStatusContract {
  defaultSize: ChatStatusSize
  defaultStatus: ChatStatusStatus
  sizes: readonly ChatStatusSize[]
  statuses: readonly ChatStatusStatus[]
  slots: readonly ChatStatusSlot[]
  states: readonly ChatStatusState[]
  visualArchetypes: readonly ChatStatusVisualArchetype[]
}

export const chatStatusContract = {
  defaultSize: 'md',
  defaultStatus: 'working',
  sizes: chatStatusSizes,
  statuses: chatStatusStatuses,
  slots: chatStatusSlots,
  states: chatStatusStates,
  visualArchetypes: chatStatusVisualArchetypes,
} satisfies ChatStatusContract
