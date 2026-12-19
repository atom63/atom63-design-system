// Generated from the `contract` block of packages/design/components/inform-dialog/component.json
// (through packages/ui-foundation/contracts/components/inform-dialog.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The blocking surface of @atom63/inform: a Dialog that carries the message beside its glyph.

export const informDialogSeverities = ['info', 'success', 'warning', 'error'] as const
export const informDialogSlots = ['inform-icon', 'inform-media'] as const
export const informDialogVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type InformDialogSeverity = (typeof informDialogSeverities)[number]
export type InformDialogSlot = (typeof informDialogSlots)[number]
export type InformDialogVisualArchetype = (typeof informDialogVisualArchetypes)[number]

export interface InformDialogContract {
  defaultSeverity: InformDialogSeverity
  severities: readonly InformDialogSeverity[]
  slots: readonly InformDialogSlot[]
  visualArchetypes: readonly InformDialogVisualArchetype[]
}

export const informDialogContract = {
  defaultSeverity: 'info',
  severities: informDialogSeverities,
  slots: informDialogSlots,
  visualArchetypes: informDialogVisualArchetypes,
} satisfies InformDialogContract
