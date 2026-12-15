// Generated from the `contract` block of packages/design/components/sidebar-nav-tree/component.json
// (through packages/ui-foundation/contracts/components/sidebar-nav-tree.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const sidebarNavTreeStates = [
  'rest',
  'hover',
  'current',
  'expanded',
  'collapsed',
  'focus-visible',
] as const
export const sidebarNavTreeTones = ['neutral', 'accent'] as const
// The tree renders Sidebar parts, so its slots are theirs: a group (sidebar-group, with its label,
// or a collapsible label button, and content), a list of rows (sidebar-menu, sidebar-menu-item), a
// link or section row (sidebar-menu-button), the section's expand toggle (collapsible-trigger), and
// a nested list (sidebar-menu-sub, sidebar-menu-sub-item, sidebar-menu-sub-button).
export const sidebarNavTreeSlots = [
  'sidebar-group',
  'sidebar-group-label',
  'sidebar-group-content',
  'sidebar-menu',
  'sidebar-menu-item',
  'sidebar-menu-button',
  'collapsible-trigger',
  'sidebar-menu-sub',
  'sidebar-menu-sub-item',
  'sidebar-menu-sub-button',
] as const
export const sidebarNavTreeVisualArchetypes = [
  'action',
  'trigger',
] as const satisfies readonly VisualArchetypeId[]

export type SidebarNavTreeState = (typeof sidebarNavTreeStates)[number]
export type SidebarNavTreeTone = (typeof sidebarNavTreeTones)[number]
export type SidebarNavTreeSlot = (typeof sidebarNavTreeSlots)[number]
export type SidebarNavTreeVisualArchetype = (typeof sidebarNavTreeVisualArchetypes)[number]

/** Earlier names of SidebarNavTreeState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const sidebarNavTreeStateAliases = { active: 'current' } as const satisfies Record<
  string,
  SidebarNavTreeState
>

/** @deprecated An earlier name of a value of SidebarNavTreeState; use the value sidebarNavTreeStateAliases maps it to. */
export type SidebarNavTreeStateAlias = keyof typeof sidebarNavTreeStateAliases

export interface SidebarNavTreeContract {
  slots: readonly SidebarNavTreeSlot[]
  defaultTone: SidebarNavTreeTone
  states: readonly SidebarNavTreeState[]
  visualArchetypes: readonly SidebarNavTreeVisualArchetype[]
  tones: readonly SidebarNavTreeTone[]
}

export const sidebarNavTreeContract = {
  slots: sidebarNavTreeSlots,
  defaultTone: 'neutral',
  states: sidebarNavTreeStates,
  visualArchetypes: sidebarNavTreeVisualArchetypes,
  tones: sidebarNavTreeTones,
} satisfies SidebarNavTreeContract
