// Generated from the `contract` block of packages/design/components/chat-composer/component.json
// (through packages/ui-foundation/contracts/components/chat-composer.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The message field of an assistant chat: a rounded field with a growing textarea, an attach slot
// and a trailing send button. The inline layout is one pill row (attach, field, actions and send)
// that grows into a block when the text wraps; the stacked layout keeps the controls in a row under
// the field. While a reply is submitted or streaming the send button becomes a stop button.

export const chatComposerStatuses = ['idle', 'submitted', 'streaming'] as const
export const chatComposerLayouts = ['inline', 'stacked'] as const
export const chatComposerSlots = [
  'chat-composer',
  'chat-composer-field',
  'chat-composer-attach',
  'chat-composer-actions',
  'chat-composer-submit',
  'chat-composer-footnote',
] as const
export const chatComposerStates = [
  'rest',
  'multiline',
  'focus-visible',
  'disabled',
  'streaming',
] as const
export const chatComposerVisualArchetypes = [
  'field',
] as const satisfies readonly VisualArchetypeId[]

export type ChatComposerStatus = (typeof chatComposerStatuses)[number]
export type ChatComposerLayout = (typeof chatComposerLayouts)[number]
export type ChatComposerSlot = (typeof chatComposerSlots)[number]
export type ChatComposerState = (typeof chatComposerStates)[number]
export type ChatComposerVisualArchetype = (typeof chatComposerVisualArchetypes)[number]

export interface ChatComposerContract {
  statuses: readonly ChatComposerStatus[]
  defaultLayout: ChatComposerLayout
  layouts: readonly ChatComposerLayout[]
  slots: readonly ChatComposerSlot[]
  states: readonly ChatComposerState[]
  visualArchetypes: readonly ChatComposerVisualArchetype[]
}

export const chatComposerContract = {
  statuses: chatComposerStatuses,
  defaultLayout: 'inline',
  layouts: chatComposerLayouts,
  slots: chatComposerSlots,
  states: chatComposerStates,
  visualArchetypes: chatComposerVisualArchetypes,
} satisfies ChatComposerContract
