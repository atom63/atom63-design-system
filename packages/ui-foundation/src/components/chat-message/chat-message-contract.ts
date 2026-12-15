// Generated from the `contract` block of packages/design/components/chat-message/component.json
// (through packages/ui-foundation/contracts/components/chat-message.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// One turn of an assistant conversation. The user's turn is a tinted bubble on the trailing side;
// the assistant's is plain text by default or a bubble. ChatMessageList is the transcript: a log
// region that holds the turns.

export const chatMessageRoles = ['user', 'assistant'] as const
export const chatMessageAppearances = ['plain', 'bubble'] as const
export const chatMessageSlots = [
  'chat-message-list',
  'chat-message',
  'chat-message-avatar',
  'chat-message-body',
  'chat-message-attachments',
  'chat-message-content',
  'chat-message-error',
  'chat-message-actions',
] as const
export const chatMessageStates = ['rest', 'streaming', 'error'] as const
export const chatMessageVisualArchetypes = [
  'surface',
] as const satisfies readonly VisualArchetypeId[]

export type ChatMessageRole = (typeof chatMessageRoles)[number]
export type ChatMessageAppearance = (typeof chatMessageAppearances)[number]
export type ChatMessageSlot = (typeof chatMessageSlots)[number]
export type ChatMessageState = (typeof chatMessageStates)[number]
export type ChatMessageVisualArchetype = (typeof chatMessageVisualArchetypes)[number]

export interface ChatMessageContract {
  roles: readonly ChatMessageRole[]
  defaultAppearance: ChatMessageAppearance
  appearances: readonly ChatMessageAppearance[]
  slots: readonly ChatMessageSlot[]
  states: readonly ChatMessageState[]
  visualArchetypes: readonly ChatMessageVisualArchetype[]
}

export const chatMessageContract = {
  roles: chatMessageRoles,
  defaultAppearance: 'plain',
  appearances: chatMessageAppearances,
  slots: chatMessageSlots,
  states: chatMessageStates,
  visualArchetypes: chatMessageVisualArchetypes,
} satisfies ChatMessageContract
