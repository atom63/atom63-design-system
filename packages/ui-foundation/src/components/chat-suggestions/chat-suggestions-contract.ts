// Generated from the `contract` block of packages/design/components/chat-suggestions/component.json
// (through packages/ui-foundation/contracts/components/chat-suggestions.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A few prompts the reader can send with one press, shown in an empty conversation above the
// ChatComposer. Each is an outline pill; they wrap onto more rows in a narrow column.

export const chatSuggestionsSlots = ['chat-suggestions', 'chat-suggestion'] as const
export const chatSuggestionsStates = ['rest', 'hover', 'focus-visible', 'disabled'] as const
export const chatSuggestionsVisualArchetypes = [
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type ChatSuggestionsSlot = (typeof chatSuggestionsSlots)[number]
export type ChatSuggestionsState = (typeof chatSuggestionsStates)[number]
export type ChatSuggestionsVisualArchetype = (typeof chatSuggestionsVisualArchetypes)[number]

export interface ChatSuggestionsContract {
  slots: readonly ChatSuggestionsSlot[]
  states: readonly ChatSuggestionsState[]
  visualArchetypes: readonly ChatSuggestionsVisualArchetype[]
}

export const chatSuggestionsContract = {
  slots: chatSuggestionsSlots,
  states: chatSuggestionsStates,
  visualArchetypes: chatSuggestionsVisualArchetypes,
} satisfies ChatSuggestionsContract
