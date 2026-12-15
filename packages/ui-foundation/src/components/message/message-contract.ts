// Generated from the `contract` block of packages/design/components/message/component.json
// (through packages/ui-foundation/contracts/components/message.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// A person-to-person chat message, separate from ChatMessage (an AI assistant's turn). direction
// sets the side and the fill: incoming on the leading side on a muted fill, outgoing on the trailing
// side in the accent. position places the message in a run of consecutive messages from one sender:
// the corners where messages join tighten, and only single and last draw the tail and show the
// avatar. The meta slot sits inside the bubble at its end with the time and, for outgoing messages,
// a delivery status (sending, sent, delivered, read, failed) named for assistive technology.
// MessageEvent is a centred row for what is not a message: a call, a date, someone joining.

export const messageDirections = ['incoming', 'outgoing'] as const
export const messagePositions = ['single', 'first', 'middle', 'last'] as const
export const messageDeliveryStates = ['sending', 'sent', 'delivered', 'read', 'failed'] as const
export const messageSlots = [
  'message-list',
  'message',
  'message-avatar',
  'message-bubble',
  'message-media',
  'message-content',
  'message-meta',
  'message-status',
  'message-event',
] as const
export const messageStates = ['rest'] as const
export const messageVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type MessageDirection = (typeof messageDirections)[number]
export type MessagePosition = (typeof messagePositions)[number]
export type MessageDeliveryState = (typeof messageDeliveryStates)[number]
export type MessageSlot = (typeof messageSlots)[number]
export type MessageState = (typeof messageStates)[number]
export type MessageVisualArchetype = (typeof messageVisualArchetypes)[number]

export interface MessageContract {
  defaultDirection: MessageDirection
  defaultPosition: MessagePosition
  directions: readonly MessageDirection[]
  positions: readonly MessagePosition[]
  deliveryStates: readonly MessageDeliveryState[]
  slots: readonly MessageSlot[]
  states: readonly MessageState[]
  visualArchetypes: readonly MessageVisualArchetype[]
}

export const messageContract = {
  defaultDirection: 'incoming',
  defaultPosition: 'single',
  directions: messageDirections,
  positions: messagePositions,
  deliveryStates: messageDeliveryStates,
  slots: messageSlots,
  states: messageStates,
  visualArchetypes: messageVisualArchetypes,
} satisfies MessageContract
