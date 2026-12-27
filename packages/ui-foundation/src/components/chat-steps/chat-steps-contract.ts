// Generated from the `contract` block of packages/design/components/chat-steps/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The tool calls and thinking steps behind an assistant reply, in a collapsible group. Each ChatStep
// shows a status icon with a text status for screen readers.

export const chatStepsSizes = ['sm', 'md'] as const
export const chatStepsStatuses = ['pending', 'running', 'complete', 'error'] as const
export const chatStepsSlots = [
  'chat-steps',
  'chat-steps-trigger',
  'chat-steps-content',
  'chat-step',
  'chat-step-icon',
  'chat-step-description',
] as const
export const chatStepsStates = ['closed', 'hover', 'open', 'running', 'focus-visible'] as const
export const chatStepsVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type ChatStepsSize = (typeof chatStepsSizes)[number]
export type ChatStepStatus = (typeof chatStepsStatuses)[number]
export type ChatStepsSlot = (typeof chatStepsSlots)[number]
export type ChatStepsState = (typeof chatStepsStates)[number]
export type ChatStepsVisualArchetype = (typeof chatStepsVisualArchetypes)[number]

export interface ChatStepsContract {
  defaultSize: ChatStepsSize
  sizes: readonly ChatStepsSize[]
  statuses: readonly ChatStepStatus[]
  slots: readonly ChatStepsSlot[]
  states: readonly ChatStepsState[]
  visualArchetypes: readonly ChatStepsVisualArchetype[]
}

export const chatStepsContract = {
  defaultSize: 'md',
  sizes: chatStepsSizes,
  statuses: chatStepsStatuses,
  slots: chatStepsSlots,
  states: chatStepsStates,
  visualArchetypes: chatStepsVisualArchetypes,
} satisfies ChatStepsContract
