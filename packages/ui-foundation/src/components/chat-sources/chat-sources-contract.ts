// Generated from the `contract` block of packages/design/components/chat-sources/component.json
// (through packages/ui-foundation/contracts/components/chat-sources.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The pages and documents an assistant reply drew on, in a collapsible list under the reply. Each
// ChatSource is a link with its host under its title, or text for a document.

export const chatSourcesSlots = [
  'chat-sources',
  'chat-sources-trigger',
  'chat-sources-content',
  'chat-source',
  'chat-source-icon',
  'chat-source-description',
] as const
export const chatSourcesStates = ['closed', 'hover', 'open', 'focus-visible'] as const
export const chatSourcesVisualArchetypes = [
  'surface',
] as const satisfies readonly VisualArchetypeId[]

export type ChatSourcesSlot = (typeof chatSourcesSlots)[number]
export type ChatSourcesState = (typeof chatSourcesStates)[number]
export type ChatSourcesVisualArchetype = (typeof chatSourcesVisualArchetypes)[number]

export interface ChatSourcesContract {
  slots: readonly ChatSourcesSlot[]
  states: readonly ChatSourcesState[]
  visualArchetypes: readonly ChatSourcesVisualArchetype[]
}

export const chatSourcesContract = {
  slots: chatSourcesSlots,
  states: chatSourcesStates,
  visualArchetypes: chatSourcesVisualArchetypes,
} satisfies ChatSourcesContract
