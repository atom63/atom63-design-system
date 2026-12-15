// Generated from the `contract` block of packages/design/components/chat-conversation/component.json
// (through packages/ui-foundation/contracts/components/chat-conversation.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The scrolling viewport of an assistant chat. It follows the newest turn while a reply streams in,
// stops following as soon as the reader scrolls up, and then offers a jump-to-latest button above
// the bottom edge.

export const chatConversationSlots = [
  'chat-conversation',
  'chat-conversation-viewport',
  'chat-conversation-content',
  'chat-conversation-jump',
] as const
export const chatConversationStates = ['following', 'scrolled-up', 'reduced-motion'] as const
export const chatConversationVisualArchetypes = [
  'surface',
] as const satisfies readonly VisualArchetypeId[]

export type ChatConversationSlot = (typeof chatConversationSlots)[number]
export type ChatConversationState = (typeof chatConversationStates)[number]
export type ChatConversationVisualArchetype = (typeof chatConversationVisualArchetypes)[number]

export interface ChatConversationContract {
  slots: readonly ChatConversationSlot[]
  states: readonly ChatConversationState[]
  visualArchetypes: readonly ChatConversationVisualArchetype[]
}

export const chatConversationContract = {
  slots: chatConversationSlots,
  states: chatConversationStates,
  visualArchetypes: chatConversationVisualArchetypes,
} satisfies ChatConversationContract
