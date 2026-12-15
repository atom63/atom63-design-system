// Generated from the `contract` block of packages/design/components/menu/component.json
// (through packages/ui-foundation/contracts/components/menu.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const menuTones = ['neutral', 'accent'] as const
export const menuItemVariants = ['default', 'destructive'] as const
export const menuStates = ['rest', 'highlighted', 'disabled', 'selected', 'submenu-open'] as const
export const menuSlots = [
  'menu-positioner',
  'menu-popup',
  'menu-item',
  'menu-item-indicator',
  'menu-sub-trigger',
  'menu-label',
  'menu-separator',
  'menu-shortcut',
] as const
export const menuVisualArchetypes = [
  'menu',
  'overlay',
] as const satisfies readonly VisualArchetypeId[]

export type MenuTone = (typeof menuTones)[number]
export type MenuItemVariant = (typeof menuItemVariants)[number]
export type MenuState = (typeof menuStates)[number]
export type MenuSlot = (typeof menuSlots)[number]
export type MenuVisualArchetype = (typeof menuVisualArchetypes)[number]

/** Earlier names of MenuTone values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const menuToneAliases = { primary: 'accent' } as const satisfies Record<string, MenuTone>

/** @deprecated An earlier name of a value of MenuTone; use the value menuToneAliases maps it to. */
export type MenuToneAlias = keyof typeof menuToneAliases

export interface MenuContract {
  defaultItemVariant: MenuItemVariant
  defaultTone: MenuTone
  itemVariants: readonly MenuItemVariant[]
  slots: readonly MenuSlot[]
  states: readonly MenuState[]
  tones: readonly MenuTone[]
  visualArchetypes: readonly MenuVisualArchetype[]
}

export const menuContract = {
  defaultItemVariant: 'default',
  defaultTone: 'neutral',
  itemVariants: menuItemVariants,
  slots: menuSlots,
  states: menuStates,
  tones: menuTones,
  visualArchetypes: menuVisualArchetypes,
} satisfies MenuContract
