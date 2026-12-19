// Generated from the `contract` block of packages/design/components/navigation-menu/component.json
// (through packages/ui-foundation/contracts/components/navigation-menu.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const navigationMenuStates = [
  'closed',
  'open',
  'current',
  'disabled',
  'starting',
  'ending',
  'hover',
  'focus-visible',
] as const
export const navigationMenuSlots = [
  'navigation-menu',
  'navigation-menu-list',
  'navigation-menu-item',
  'navigation-menu-trigger',
  'navigation-menu-content',
  'navigation-menu-portal',
  'navigation-menu-positioner',
  'navigation-menu-popup',
  'navigation-menu-viewport',
  'navigation-menu-link',
  'navigation-menu-indicator',
] as const
export const navigationMenuVisualArchetypes = [
  'trigger',
  'overlay',
  'surface',
] as const satisfies readonly VisualArchetypeId[]

export type NavigationMenuState = (typeof navigationMenuStates)[number]
export type NavigationMenuSlot = (typeof navigationMenuSlots)[number]
export type NavigationMenuVisualArchetype = (typeof navigationMenuVisualArchetypes)[number]

/** Earlier names of NavigationMenuState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const navigationMenuStateAliases = { active: 'current' } as const satisfies Record<
  string,
  NavigationMenuState
>

/** @deprecated An earlier name of a value of NavigationMenuState; use the value navigationMenuStateAliases maps it to. */
export type NavigationMenuStateAlias = keyof typeof navigationMenuStateAliases

export interface NavigationMenuContract {
  slots: readonly NavigationMenuSlot[]
  states: readonly NavigationMenuState[]
  visualArchetypes: readonly NavigationMenuVisualArchetype[]
}

export const navigationMenuContract = {
  slots: navigationMenuSlots,
  states: navigationMenuStates,
  visualArchetypes: navigationMenuVisualArchetypes,
} satisfies NavigationMenuContract
