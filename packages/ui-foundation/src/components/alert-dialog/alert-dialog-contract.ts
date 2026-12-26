// Generated from the `contract` block of packages/design/components/alert-dialog/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { A11yPatternBinding } from '../../a11y/types'
import type { VisualArchetypeId } from '../../visual-archetypes'

export const alertDialogVariants = ['default', 'error', 'info', 'success', 'warning'] as const
export const alertDialogMobilePlacements = ['bottom', 'center'] as const
export const alertDialogFooterVariants = ['default', 'bare'] as const
export const alertDialogSizes = ['md', 'sm'] as const
export const alertDialogStates = ['closed', 'open', 'starting', 'ending'] as const
export const alertDialogSlots = [
  'alert-dialog-portal',
  'alert-dialog-trigger',
  'alert-dialog-backdrop',
  'alert-dialog-viewport',
  'alert-dialog-popup',
  'alert-dialog-header',
  'alert-dialog-footer',
  'alert-dialog-media',
  'alert-dialog-title',
  'alert-dialog-description',
  'alert-dialog-close',
  'alert-dialog-action',
  'alert-dialog-cancel',
] as const
export const alertDialogVisualArchetypes = [
  'overlay',
  'surface',
  'trigger',
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type AlertDialogVariant = (typeof alertDialogVariants)[number]
export type AlertDialogMobilePlacement = (typeof alertDialogMobilePlacements)[number]
export type AlertDialogFooterVariant = (typeof alertDialogFooterVariants)[number]
export type AlertDialogSize = (typeof alertDialogSizes)[number]
export type AlertDialogState = (typeof alertDialogStates)[number]
export type AlertDialogSlot = (typeof alertDialogSlots)[number]
export type AlertDialogVisualArchetype = (typeof alertDialogVisualArchetypes)[number]

export interface AlertDialogContract {
  /** The WAI-ARIA APG pattern the component implements. */
  accessibility: A11yPatternBinding
  defaultFooterVariant: AlertDialogFooterVariant
  defaultMobilePlacement: AlertDialogMobilePlacement
  defaultSize: AlertDialogSize
  defaultVariant: AlertDialogVariant
  footerVariants: readonly AlertDialogFooterVariant[]
  mobilePlacements: readonly AlertDialogMobilePlacement[]
  sizes: readonly AlertDialogSize[]
  slots: readonly AlertDialogSlot[]
  states: readonly AlertDialogState[]
  variants: readonly AlertDialogVariant[]
  visualArchetypes: readonly AlertDialogVisualArchetype[]
}

export const alertDialogContract = {
  accessibility: { pattern: 'alertdialog' },
  defaultFooterVariant: 'default',
  defaultMobilePlacement: 'bottom',
  defaultSize: 'md',
  defaultVariant: 'default',
  footerVariants: alertDialogFooterVariants,
  mobilePlacements: alertDialogMobilePlacements,
  sizes: alertDialogSizes,
  slots: alertDialogSlots,
  states: alertDialogStates,
  variants: alertDialogVariants,
  visualArchetypes: alertDialogVisualArchetypes,
} satisfies AlertDialogContract
