// Generated from the `contract` block of packages/design/components/chat-approval/component.json
// (through packages/ui-foundation/contracts/components/chat-approval.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Asks the person to allow or deny one action an assistant wants to take, then shows their answer in
// its place.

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

export type ChatApprovalStatus = (typeof chatApprovalStatuses)[number]
export type ChatApprovalSlot = (typeof chatApprovalSlots)[number]
export type ChatApprovalState = (typeof chatApprovalStates)[number]
export type ChatApprovalVisualArchetype = (typeof chatApprovalVisualArchetypes)[number]

export interface ChatApprovalContract {
  statuses: readonly ChatApprovalStatus[]
  slots: readonly ChatApprovalSlot[]
  states: readonly ChatApprovalState[]
  visualArchetypes: readonly ChatApprovalVisualArchetype[]
}

export const chatApprovalContract = {
  statuses: chatApprovalStatuses,
  slots: chatApprovalSlots,
  states: chatApprovalStates,
  visualArchetypes: chatApprovalVisualArchetypes,
} satisfies ChatApprovalContract
