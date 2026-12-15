// Generated from the `contract` block of packages/design/components/dropdown-menu/component.json
// (through packages/ui-foundation/contracts/components/dropdown-menu.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { A11yPatternBinding } from '../../a11y/types'
import type { VisualArchetypeId } from '../../visual-archetypes'
import { type MenuTone, menuTones } from '../menu/menu-contract'

// Items take the `itemVariants` (default, destructive). Items, labels and submenu triggers also take
// a boolean `inset` (web only), a layout aid rather than an axis: it indents the row to the checkbox
// and radio indicator column so plain rows line up with checkable ones. Built-in icons are a check
// mark for checked rows and a chevron toward the inline end for submenu triggers; it mirrors in
// right-to-left.

export const dropdownMenuItemVariants = ['default', 'destructive'] as const
export const dropdownMenuStates = [
  'closed',
  'open',
  'highlighted',
  'disabled',
  'checked',
  'unchecked',
  'submenu-open',
  'destructive',
] as const
export const dropdownMenuSlots = [
  'dropdown-menu',
  'dropdown-menu-trigger',
  'dropdown-menu-group',
  'dropdown-menu-portal',
  'dropdown-menu-positioner',
  'dropdown-menu-content',
  'dropdown-menu-item',
  'dropdown-menu-checkbox-item',
  'dropdown-menu-radio-group',
  'dropdown-menu-radio-item',
  'dropdown-menu-item-indicator',
  'dropdown-menu-label',
  'dropdown-menu-separator',
  'dropdown-menu-shortcut',
  'dropdown-menu-sub',
  'dropdown-menu-sub-trigger',
  'dropdown-menu-sub-positioner',
  'dropdown-menu-sub-content',
] as const
export const dropdownMenuVisualArchetypes = [
  'menu',
  'overlay',
  'trigger',
  'action',
  'choice',
] as const satisfies readonly VisualArchetypeId[]

export type DropdownMenuItemVariant = (typeof dropdownMenuItemVariants)[number]
export type DropdownMenuState = (typeof dropdownMenuStates)[number]
export type DropdownMenuSlot = (typeof dropdownMenuSlots)[number]
export type DropdownMenuVisualArchetype = (typeof dropdownMenuVisualArchetypes)[number]

export interface DropdownMenuContract {
  /** The WAI-ARIA APG pattern the component implements. */
  accessibility: A11yPatternBinding
  defaultItemVariant: DropdownMenuItemVariant
  itemVariants: readonly DropdownMenuItemVariant[]
  slots: readonly DropdownMenuSlot[]
  states: readonly DropdownMenuState[]
  tones: readonly MenuTone[]
  visualArchetypes: readonly DropdownMenuVisualArchetype[]
}

export const dropdownMenuContract = {
  accessibility: { pattern: 'menu-button', options: { wrap: 'wrap' } },
  defaultItemVariant: 'default',
  itemVariants: dropdownMenuItemVariants,
  slots: dropdownMenuSlots,
  states: dropdownMenuStates,
  tones: menuTones,
  visualArchetypes: dropdownMenuVisualArchetypes,
} satisfies DropdownMenuContract
