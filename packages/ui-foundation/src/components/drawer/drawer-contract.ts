// Generated from the `contract` block of packages/design/components/drawer/component.json
// (through packages/ui-foundation/contracts/components/drawer.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { A11yPatternBinding } from '../../a11y/types'
import type { VisualArchetypeId } from '../../visual-archetypes'

export const drawerDirections = ['top', 'bottom', 'left', 'right'] as const
export const drawerFooterVariants = ['default', 'bare'] as const
export const drawerStates = ['closed', 'open', 'dragging', 'snapped'] as const
export const drawerSlots = [
  'drawer',
  'drawer-trigger',
  'drawer-portal',
  'drawer-overlay',
  'drawer-content',
  'drawer-handle',
  'drawer-header',
  'drawer-title',
  'drawer-description',
  'drawer-body',
  'drawer-footer',
  'drawer-close',
] as const
export const drawerVisualArchetypes = [
  'overlay',
  'surface',
  'trigger',
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type DrawerDirection = (typeof drawerDirections)[number]
export type DrawerFooterVariant = (typeof drawerFooterVariants)[number]
export type DrawerState = (typeof drawerStates)[number]
export type DrawerSlot = (typeof drawerSlots)[number]
export type DrawerVisualArchetype = (typeof drawerVisualArchetypes)[number]

export interface DrawerContract {
  /** The WAI-ARIA APG pattern the component implements. */
  accessibility: A11yPatternBinding
  defaultDirection: DrawerDirection
  defaultFooterVariant: DrawerFooterVariant
  directions: readonly DrawerDirection[]
  footerVariants: readonly DrawerFooterVariant[]
  slots: readonly DrawerSlot[]
  states: readonly DrawerState[]
  visualArchetypes: readonly DrawerVisualArchetype[]
}

export const drawerContract = {
  accessibility: { pattern: 'dialog-modal' },
  defaultDirection: 'bottom',
  defaultFooterVariant: 'default',
  directions: drawerDirections,
  footerVariants: drawerFooterVariants,
  slots: drawerSlots,
  states: drawerStates,
  visualArchetypes: drawerVisualArchetypes,
} satisfies DrawerContract
