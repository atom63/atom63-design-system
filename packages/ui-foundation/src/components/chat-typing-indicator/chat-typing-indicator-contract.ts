// Generated from the `contract` block of packages/design/components/chat-typing-indicator/component.json
// (through packages/ui-foundation/contracts/components/chat-typing-indicator.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Three dots that pulse while the assistant prepares its reply. It is a polite status region with a
// text label; with reduced motion the dots hold still.

export const chatTypingIndicatorSlots = [
  'chat-typing-indicator',
  'chat-typing-indicator-dot',
] as const
export const chatTypingIndicatorStates = ['rest'] as const
export const chatTypingIndicatorVisualArchetypes = [
  'marker',
] as const satisfies readonly VisualArchetypeId[]

export type ChatTypingIndicatorSlot = (typeof chatTypingIndicatorSlots)[number]
export type ChatTypingIndicatorState = (typeof chatTypingIndicatorStates)[number]
export type ChatTypingIndicatorVisualArchetype =
  (typeof chatTypingIndicatorVisualArchetypes)[number]

export interface ChatTypingIndicatorContract {
  slots: readonly ChatTypingIndicatorSlot[]
  states: readonly ChatTypingIndicatorState[]
  visualArchetypes: readonly ChatTypingIndicatorVisualArchetype[]
}

export const chatTypingIndicatorContract = {
  slots: chatTypingIndicatorSlots,
  states: chatTypingIndicatorStates,
  visualArchetypes: chatTypingIndicatorVisualArchetypes,
} satisfies ChatTypingIndicatorContract
