// Generated from the `contract` block of packages/design/components/chat-approval/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Asks the person to allow or deny one action an assistant wants to take, then shows their answer in
// its place.

export const chatApprovalSizes = ['sm', 'md'] as const
export const chatApprovalStatuses = ['requested', 'allowed', 'denied'] as const
export const chatApprovalSlots = [
  'chat-approval',
  'chat-approval-icon',
  'chat-approval-title',
  'chat-approval-description',
  'chat-approval-actions',
  'chat-approval-result',
] as const
export const chatApprovalStates = ['requested', 'allowed', 'denied'] as const
export const chatApprovalVisualArchetypes = [
  'surface',
] as const satisfies readonly VisualArchetypeId[]

export type ChatApprovalSize = (typeof chatApprovalSizes)[number]
export type ChatApprovalStatus = (typeof chatApprovalStatuses)[number]
export type ChatApprovalSlot = (typeof chatApprovalSlots)[number]
export type ChatApprovalState = (typeof chatApprovalStates)[number]
export type ChatApprovalVisualArchetype = (typeof chatApprovalVisualArchetypes)[number]

export interface ChatApprovalContract {
  defaultSize: ChatApprovalSize
  sizes: readonly ChatApprovalSize[]
  statuses: readonly ChatApprovalStatus[]
  slots: readonly ChatApprovalSlot[]
  states: readonly ChatApprovalState[]
  visualArchetypes: readonly ChatApprovalVisualArchetype[]
}

export const chatApprovalContract = {
  defaultSize: 'md',
  sizes: chatApprovalSizes,
  statuses: chatApprovalStatuses,
  slots: chatApprovalSlots,
  states: chatApprovalStates,
  visualArchetypes: chatApprovalVisualArchetypes,
} satisfies ChatApprovalContract
