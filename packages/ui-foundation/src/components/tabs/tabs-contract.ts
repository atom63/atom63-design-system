// Generated from the `contract` block of packages/design/components/tabs/component.json
// (through packages/ui-foundation/contracts/components/tabs.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { A11yPatternBinding } from '../../a11y/types'
import type { VisualArchetypeId } from '../../visual-archetypes'

// Faithful to prod @atom63/ui tabs.tsx: the TabsList carries a `variant` (default = a filled pill
// track, underline = an underline indicator, attached = borderless folder tabs) and a `size` ramp.
// TabsTab also takes the size so items scale with the list.

export const tabsVariants = ['default', 'underline', 'attached'] as const
export const tabsSizes = ['xs', 'sm', 'md', 'lg'] as const
export const tabsOrientations = ['horizontal', 'vertical'] as const
export const tabsStates = ['rest', 'hover', 'selected', 'focus-visible', 'disabled'] as const
export const tabsSlots = ['tabs', 'tabs-list', 'tabs-tab', 'tab-indicator', 'tabs-content'] as const
export const tabsVisualArchetypes = [
  'segment',
  'surface',
] as const satisfies readonly VisualArchetypeId[]

export type TabsVariant = (typeof tabsVariants)[number]
export type TabsSize = (typeof tabsSizes)[number]
export type TabsOrientation = (typeof tabsOrientations)[number]
export type TabsState = (typeof tabsStates)[number]
export type TabsSlot = (typeof tabsSlots)[number]
export type TabsVisualArchetype = (typeof tabsVisualArchetypes)[number]

/** Earlier names of TabsSize values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const tabsSizeAliases = { default: 'md' } as const satisfies Record<string, TabsSize>

/** @deprecated An earlier name of a value of TabsSize; use the value tabsSizeAliases maps it to. */
export type TabsSizeAlias = keyof typeof tabsSizeAliases

export interface TabsContract {
  /** The WAI-ARIA APG pattern the component implements. */
  accessibility: A11yPatternBinding
  defaultVariant: TabsVariant
  defaultSize: TabsSize
  variants: readonly TabsVariant[]
  sizes: readonly TabsSize[]
  slots: readonly TabsSlot[]
  orientations: readonly TabsOrientation[]
  states: readonly TabsState[]
  visualArchetypes: readonly TabsVisualArchetype[]
}

export const tabsContract = {
  accessibility: { pattern: 'tabs', options: { activation: 'automatic' } },
  defaultVariant: 'default',
  defaultSize: 'md',
  variants: tabsVariants,
  sizes: tabsSizes,
  slots: tabsSlots,
  orientations: tabsOrientations,
  states: tabsStates,
  visualArchetypes: tabsVisualArchetypes,
} satisfies TabsContract
