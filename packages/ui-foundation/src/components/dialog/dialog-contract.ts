// Generated from the `contract` block of packages/design/components/dialog/component.json
// (through packages/ui-foundation/contracts/components/dialog.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { A11yPatternBinding } from '../../a11y/types'
import type { VisualArchetypeId } from '../../visual-archetypes'

export const dialogSizes = ['sm', 'md', 'lg'] as const
export const dialogMobilePlacements = ['bottom', 'center'] as const
export const dialogFooterVariants = ['default', 'bare'] as const
export const dialogStates = [
  'closed',
  'open',
  'hover',
  'pressed',
  'starting',
  'ending',
  'focus-visible',
] as const
export const dialogSlots = [
  'dialog-portal',
  'dialog-trigger',
  'dialog-backdrop',
  'dialog-viewport',
  'dialog-popup',
  'dialog-close',
  'dialog-close-button',
  'dialog-header',
  'dialog-title',
  'dialog-description',
  'dialog-panel',
  'dialog-footer',
] as const
export const dialogVisualArchetypes = [
  'overlay',
  'surface',
  'trigger',
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type DialogSize = (typeof dialogSizes)[number]
export type DialogMobilePlacement = (typeof dialogMobilePlacements)[number]
export type DialogFooterVariant = (typeof dialogFooterVariants)[number]
export type DialogState = (typeof dialogStates)[number]
export type DialogSlot = (typeof dialogSlots)[number]
export type DialogVisualArchetype = (typeof dialogVisualArchetypes)[number]

/** Earlier names of DialogSize values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const dialogSizeAliases = { default: 'md' } as const satisfies Record<string, DialogSize>

/** @deprecated An earlier name of a value of DialogSize; use the value dialogSizeAliases maps it to. */
export type DialogSizeAlias = keyof typeof dialogSizeAliases

export interface DialogContract {
  /** The WAI-ARIA APG pattern the component implements. */
  accessibility: A11yPatternBinding
  defaultFooterVariant: DialogFooterVariant
  defaultMobilePlacement: DialogMobilePlacement
  defaultSize: DialogSize
  footerVariants: readonly DialogFooterVariant[]
  mobilePlacements: readonly DialogMobilePlacement[]
  sizes: readonly DialogSize[]
  slots: readonly DialogSlot[]
  states: readonly DialogState[]
  visualArchetypes: readonly DialogVisualArchetype[]
}

export const dialogContract = {
  accessibility: { pattern: 'dialog-modal' },
  defaultFooterVariant: 'default',
  defaultMobilePlacement: 'bottom',
  defaultSize: 'md',
  footerVariants: dialogFooterVariants,
  mobilePlacements: dialogMobilePlacements,
  sizes: dialogSizes,
  slots: dialogSlots,
  states: dialogStates,
  visualArchetypes: dialogVisualArchetypes,
} satisfies DialogContract
