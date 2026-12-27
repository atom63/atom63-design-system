// Generated from the `contract` block of packages/design/components/chat-suggestions/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A few prompts the reader can send with one press, shown in an empty conversation above the
// ChatComposer. Each is an outline pill; they wrap onto more rows in a narrow column.

export const chatSuggestionsSizes = ['sm', 'md'] as const
export const chatSuggestionsSlots = ['chat-suggestions', 'chat-suggestion'] as const
export const chatSuggestionsStates = ['rest', 'hover', 'focus-visible', 'disabled'] as const
export const chatSuggestionsVisualArchetypes = [
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type ChatSuggestionsSize = (typeof chatSuggestionsSizes)[number]
export type ChatSuggestionsSlot = (typeof chatSuggestionsSlots)[number]
export type ChatSuggestionsState = (typeof chatSuggestionsStates)[number]
export type ChatSuggestionsVisualArchetype = (typeof chatSuggestionsVisualArchetypes)[number]

export interface ChatSuggestionsContract {
  defaultSize: ChatSuggestionsSize
  sizes: readonly ChatSuggestionsSize[]
  slots: readonly ChatSuggestionsSlot[]
  states: readonly ChatSuggestionsState[]
  visualArchetypes: readonly ChatSuggestionsVisualArchetype[]
}

export const chatSuggestionsContract = {
  defaultSize: 'md',
  sizes: chatSuggestionsSizes,
  slots: chatSuggestionsSlots,
  states: chatSuggestionsStates,
  visualArchetypes: chatSuggestionsVisualArchetypes,
} satisfies ChatSuggestionsContract
