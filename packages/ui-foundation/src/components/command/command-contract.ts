// Generated from the `contract` block of packages/design/components/command/component.json
// (through packages/ui-foundation/contracts/components/command.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const commandSlots = [
  'command',
  'command-dialog-trigger',
  'command-dialog-backdrop',
  'command-dialog-viewport',
  'command-dialog-popup',
  'command-input-wrapper',
  'command-input',
  'command-input-end',
  'command-panel',
  'command-list',
  'command-empty',
  'command-group',
  'command-group-label',
  'command-collection',
  'command-item',
  'command-separator',
  'command-shortcut',
  'command-footer',
] as const
export const commandStates = [
  'closed',
  'open',
  'empty',
  'highlighted',
  'disabled',
  'focus-visible',
] as const
export const commandVisualArchetypes = [
  'overlay',
  'surface',
  'field',
  'menu',
] as const satisfies readonly VisualArchetypeId[]

export type CommandSlot = (typeof commandSlots)[number]
export type CommandState = (typeof commandStates)[number]
export type CommandVisualArchetype = (typeof commandVisualArchetypes)[number]

export interface CommandContract {
  slots: readonly CommandSlot[]
  states: readonly CommandState[]
  visualArchetypes: readonly CommandVisualArchetype[]
}

export const commandContract = {
  slots: commandSlots,
  states: commandStates,
  visualArchetypes: commandVisualArchetypes,
} satisfies CommandContract
