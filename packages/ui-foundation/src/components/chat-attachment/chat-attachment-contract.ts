// Generated from the `contract` block of packages/design/components/chat-attachment/component.json
// (through packages/ui-foundation/contracts/components/chat-attachment.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A file sent with a message or waiting in a composer: a chip with a square preview, the file's name
// and type, and a remove button when the host can remove it. ChatAttachments lays chips out in a
// wrapping list.

export const chatAttachmentSlots = [
  'chat-attachments',
  'chat-attachment',
  'chat-attachment-preview',
  'chat-attachment-name',
  'chat-attachment-description',
  'chat-attachment-remove',
] as const
export const chatAttachmentStates = ['rest', 'busy'] as const
export const chatAttachmentVisualArchetypes = [
  'surface',
] as const satisfies readonly VisualArchetypeId[]

export type ChatAttachmentSlot = (typeof chatAttachmentSlots)[number]
export type ChatAttachmentState = (typeof chatAttachmentStates)[number]
export type ChatAttachmentVisualArchetype = (typeof chatAttachmentVisualArchetypes)[number]

export interface ChatAttachmentContract {
  slots: readonly ChatAttachmentSlot[]
  states: readonly ChatAttachmentState[]
  visualArchetypes: readonly ChatAttachmentVisualArchetype[]
}

export const chatAttachmentContract = {
  slots: chatAttachmentSlots,
  states: chatAttachmentStates,
  visualArchetypes: chatAttachmentVisualArchetypes,
} satisfies ChatAttachmentContract
