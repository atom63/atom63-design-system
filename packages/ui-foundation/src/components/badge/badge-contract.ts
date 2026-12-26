// Generated from the `contract` block of packages/design/components/badge/component.json
// (through packages/ui-foundation/contracts/components/badge.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Solid/surface + semantic sets are faithful to prod @atom63/ui badge.tsx. Palette hues back
// category/tag colors via the `--a63-badge-*` contract in @atom63/styles (which references
// foundation --color-* primitives). `dot` adds a leading dot, in the text color or one of the
// palette hues (dotColors), so a label can carry a category color on any variant.

export const badgeSolidVariants = [
  'default',
  'primary',
  'secondary',
  'destructive',
  'outline',
  'glass',
  'muted',
  'accent',
] as const
export const badgeSemanticVariants = ['error', 'info', 'success', 'warning'] as const
export const badgePaletteVariants = [
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
  'neutral',
] as const
export const badgeVariants = [
  ...badgeSolidVariants,
  ...badgeSemanticVariants,
  ...badgePaletteVariants,
] as const
export const badgeSizes = ['sm', 'md', 'lg'] as const
export const badgeDotColors = [
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
  'neutral',
] as const
export const badgeSlots = ['badge', 'badge-dot'] as const
export const badgeStates = ['rest', 'interactive', 'disabled', 'focus-visible'] as const
export const badgeVisualArchetypes = ['marker'] as const satisfies readonly VisualArchetypeId[]

export type BadgeVariant = (typeof badgeVariants)[number]
export type BadgeSize = (typeof badgeSizes)[number]
export type BadgeDotColor = (typeof badgeDotColors)[number]
export type BadgeSlot = (typeof badgeSlots)[number]
export type BadgeState = (typeof badgeStates)[number]
export type BadgeVisualArchetype = (typeof badgeVisualArchetypes)[number]

/** Earlier names of BadgeState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const badgeStateAliases = { resting: 'rest' } as const satisfies Record<string, BadgeState>

/** @deprecated An earlier name of a value of BadgeState; use the value badgeStateAliases maps it to. */
export type BadgeStateAlias = keyof typeof badgeStateAliases

export interface BadgeContract {
  defaultSize: BadgeSize
  defaultVariant: BadgeVariant
  dotColors: readonly BadgeDotColor[]
  paletteVariants: typeof badgePaletteVariants
  semanticVariants: typeof badgeSemanticVariants
  sizes: readonly BadgeSize[]
  slots: readonly BadgeSlot[]
  solidVariants: typeof badgeSolidVariants
  states: readonly BadgeState[]
  variants: readonly BadgeVariant[]
  visualArchetypes: readonly BadgeVisualArchetype[]
}

export const badgeContract = {
  defaultSize: 'md',
  defaultVariant: 'default',
  dotColors: badgeDotColors,
  paletteVariants: badgePaletteVariants,
  semanticVariants: badgeSemanticVariants,
  sizes: badgeSizes,
  slots: badgeSlots,
  solidVariants: badgeSolidVariants,
  states: badgeStates,
  variants: badgeVariants,
  visualArchetypes: badgeVisualArchetypes,
} satisfies BadgeContract
