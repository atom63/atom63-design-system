// Generated from the `contract` block of packages/design/components/chat-change/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// One change an assistant made to the person's work, in one row: a thumbnail, a sentence that
// unfolds its details, a button that shows how it was while held, and undo or redo.

export const chatChangeSizes = ['sm', 'md'] as const
export const chatChangeStatuses = ['applied', 'undone'] as const
export const chatChangeSlots = [
  'chat-change',
  'chat-change-media',
  'chat-change-trigger',
  'chat-change-title',
  'chat-change-actions',
  'chat-change-compare',
  'chat-change-undo',
  'chat-change-content',
  'chat-change-detail',
] as const
export const chatChangeStates = ['rest', 'open', 'undone', 'comparing', 'focus-visible'] as const
export const chatChangeVisualArchetypes = ['marker'] as const satisfies readonly VisualArchetypeId[]

export type ChatChangeSize = (typeof chatChangeSizes)[number]
export type ChatChangeStatus = (typeof chatChangeStatuses)[number]
export type ChatChangeSlot = (typeof chatChangeSlots)[number]
export type ChatChangeState = (typeof chatChangeStates)[number]
export type ChatChangeVisualArchetype = (typeof chatChangeVisualArchetypes)[number]

export interface ChatChangeContract {
  defaultSize: ChatChangeSize
  defaultStatus: ChatChangeStatus
  sizes: readonly ChatChangeSize[]
  statuses: readonly ChatChangeStatus[]
  slots: readonly ChatChangeSlot[]
  states: readonly ChatChangeState[]
  visualArchetypes: readonly ChatChangeVisualArchetype[]
}

export const chatChangeContract = {
  defaultSize: 'md',
  defaultStatus: 'applied',
  sizes: chatChangeSizes,
  statuses: chatChangeStatuses,
  slots: chatChangeSlots,
  states: chatChangeStates,
  visualArchetypes: chatChangeVisualArchetypes,
} satisfies ChatChangeContract
