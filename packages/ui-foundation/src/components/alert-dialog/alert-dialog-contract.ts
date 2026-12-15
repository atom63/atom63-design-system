// Generated from the `contract` block of packages/design/components/alert-dialog/component.json
// (through packages/ui-foundation/contracts/components/alert-dialog.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { A11yPatternBinding } from '../../a11y/types'
import type { VisualArchetypeId } from '../../visual-archetypes'

export const alertDialogVariants = ['default', 'error', 'info', 'success', 'warning'] as const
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
export type AlertDialogFooterVariant = (typeof alertDialogFooterVariants)[number]
export type AlertDialogSize = (typeof alertDialogSizes)[number]
export type AlertDialogState = (typeof alertDialogStates)[number]
export type AlertDialogSlot = (typeof alertDialogSlots)[number]
export type AlertDialogVisualArchetype = (typeof alertDialogVisualArchetypes)[number]

/** Earlier names of AlertDialogVariant values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const alertDialogVariantAliases = { destructive: 'error' } as const satisfies Record<
  string,
  AlertDialogVariant
>

/** @deprecated An earlier name of a value of AlertDialogVariant; use the value alertDialogVariantAliases maps it to. */
export type AlertDialogVariantAlias = keyof typeof alertDialogVariantAliases

/** Earlier names of AlertDialogSize values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const alertDialogSizeAliases = { default: 'md' } as const satisfies Record<
  string,
  AlertDialogSize
>

/** @deprecated An earlier name of a value of AlertDialogSize; use the value alertDialogSizeAliases maps it to. */
export type AlertDialogSizeAlias = keyof typeof alertDialogSizeAliases

export interface AlertDialogContract {
  /** The WAI-ARIA APG pattern the component implements. */
  accessibility: A11yPatternBinding
  defaultFooterVariant: AlertDialogFooterVariant
  defaultSize: AlertDialogSize
  defaultVariant: AlertDialogVariant
  footerVariants: readonly AlertDialogFooterVariant[]
  sizes: readonly AlertDialogSize[]
  slots: readonly AlertDialogSlot[]
  states: readonly AlertDialogState[]
  variants: readonly AlertDialogVariant[]
  visualArchetypes: readonly AlertDialogVisualArchetype[]
}

export const alertDialogContract = {
  accessibility: { pattern: 'alertdialog' },
  defaultFooterVariant: 'default',
  defaultSize: 'md',
  defaultVariant: 'default',
  footerVariants: alertDialogFooterVariants,
  sizes: alertDialogSizes,
  slots: alertDialogSlots,
  states: alertDialogStates,
  variants: alertDialogVariants,
  visualArchetypes: alertDialogVisualArchetypes,
} satisfies AlertDialogContract
