// Generated from the `contract` block of packages/design/components/breadcrumb/component.json
// (through packages/ui-foundation/contracts/components/breadcrumb.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const breadcrumbCompositions = ['full', 'collapsed', 'custom-separator'] as const
export const breadcrumbStates = ['rest', 'hover', 'focus-visible', 'current'] as const
export const breadcrumbSlots = [
  'breadcrumb',
  'breadcrumb-list',
  'breadcrumb-item',
  'breadcrumb-link',
  'breadcrumb-page',
  'breadcrumb-separator',
  'breadcrumb-ellipsis',
] as const
export const breadcrumbVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type BreadcrumbComposition = (typeof breadcrumbCompositions)[number]
export type BreadcrumbState = (typeof breadcrumbStates)[number]
export type BreadcrumbSlot = (typeof breadcrumbSlots)[number]
export type BreadcrumbVisualArchetype = (typeof breadcrumbVisualArchetypes)[number]

/** Earlier names of BreadcrumbState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const breadcrumbStateAliases = { focus: 'focus-visible' } as const satisfies Record<
  string,
  BreadcrumbState
>

/** @deprecated An earlier name of a value of BreadcrumbState; use the value breadcrumbStateAliases maps it to. */
export type BreadcrumbStateAlias = keyof typeof breadcrumbStateAliases

export interface BreadcrumbContract {
  compositions: readonly BreadcrumbComposition[]
  slots: readonly BreadcrumbSlot[]
  states: readonly BreadcrumbState[]
  visualArchetypes: readonly BreadcrumbVisualArchetype[]
}

export const breadcrumbContract = {
  compositions: breadcrumbCompositions,
  slots: breadcrumbSlots,
  states: breadcrumbStates,
  visualArchetypes: breadcrumbVisualArchetypes,
} satisfies BreadcrumbContract
