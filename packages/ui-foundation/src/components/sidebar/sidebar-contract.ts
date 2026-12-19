// Generated from the `contract` block of packages/design/components/sidebar/component.json
// (through packages/ui-foundation/contracts/components/sidebar.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Faithful to prod @atom63/ui sidebar.tsx: the Sidebar has three variant unions (side / variant /
// collapsible) plus the two menu-button ramps (variant + size) and the sub-button size ramp. The
// many structural parts each get a data-slot; these are enumerated as the contract's slots so
// consumers can target them. The side is logical: 'left' is the inline start, so the sidebar sits on
// the right under dir="rtl" ('right' is the inline end). Menu buttons and sub-buttons take tone
// (neutral/accent) for their active state: neutral is the hover plate with primary text, accent the
// opt-in primary wash with accent text.

export const sidebarSides = ['left', 'right'] as const
export const sidebarVariants = ['sidebar', 'floating', 'inset', 'plain'] as const
export const sidebarCollapsibles = ['offcanvas', 'icon', 'none'] as const
export const sidebarMenuButtonVariants = ['default', 'outline'] as const
export const sidebarMenuButtonSizes = ['sm', 'md', 'lg'] as const
export const sidebarMenuButtonTones = ['neutral', 'accent'] as const
export const sidebarMenuSubButtonSizes = ['sm', 'md'] as const
export const sidebarStates = [
  'expanded',
  'collapsed',
  'hover',
  'pressed',
  'open',
  'focus-visible',
  'disabled',
  'current',
] as const
export const sidebarSlots = [
  'sidebar-wrapper',
  'sidebar',
  'sidebar-gap',
  'sidebar-container',
  'sidebar-inner',
  'sidebar-trigger',
  'sidebar-rail',
  'sidebar-inset',
  'sidebar-input',
  'sidebar-header',
  'sidebar-footer',
  'sidebar-separator',
  'sidebar-content',
  'sidebar-group',
  'sidebar-group-label',
  'sidebar-group-action',
  'sidebar-group-content',
  'sidebar-menu',
  'sidebar-menu-item',
  'sidebar-menu-button',
  'sidebar-menu-row',
  'sidebar-menu-action',
  'sidebar-menu-badge',
  'sidebar-menu-skeleton',
  'sidebar-menu-sub',
  'sidebar-menu-sub-item',
  'sidebar-menu-sub-button',
] as const
export const sidebarVisualArchetypes = [
  'surface',
  'action',
  'field',
  'trigger',
] as const satisfies readonly VisualArchetypeId[]

export type SidebarSide = (typeof sidebarSides)[number]
export type SidebarVariant = (typeof sidebarVariants)[number]
export type SidebarCollapsible = (typeof sidebarCollapsibles)[number]
export type SidebarMenuButtonVariant = (typeof sidebarMenuButtonVariants)[number]
export type SidebarMenuButtonSize = (typeof sidebarMenuButtonSizes)[number]
export type SidebarMenuButtonTone = (typeof sidebarMenuButtonTones)[number]
export type SidebarMenuSubButtonSize = (typeof sidebarMenuSubButtonSizes)[number]
export type SidebarState = (typeof sidebarStates)[number]
export type SidebarSlot = (typeof sidebarSlots)[number]
export type SidebarVisualArchetype = (typeof sidebarVisualArchetypes)[number]

/** Earlier names of SidebarMenuButtonSize values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const sidebarMenuButtonSizeAliases = { default: 'md' } as const satisfies Record<
  string,
  SidebarMenuButtonSize
>

/** @deprecated An earlier name of a value of SidebarMenuButtonSize; use the value sidebarMenuButtonSizeAliases maps it to. */
export type SidebarMenuButtonSizeAlias = keyof typeof sidebarMenuButtonSizeAliases

export interface SidebarContract {
  defaultSide: SidebarSide
  defaultVariant: SidebarVariant
  defaultCollapsible: SidebarCollapsible
  defaultMenuButtonVariant: SidebarMenuButtonVariant
  defaultMenuButtonSize: SidebarMenuButtonSize
  defaultMenuButtonTone: SidebarMenuButtonTone
  defaultMenuSubButtonSize: SidebarMenuSubButtonSize
  sides: readonly SidebarSide[]
  variants: readonly SidebarVariant[]
  collapsibles: readonly SidebarCollapsible[]
  menuButtonVariants: readonly SidebarMenuButtonVariant[]
  menuButtonSizes: readonly SidebarMenuButtonSize[]
  menuSubButtonSizes: readonly SidebarMenuSubButtonSize[]
  states: readonly SidebarState[]
  slots: readonly SidebarSlot[]
  visualArchetypes: readonly SidebarVisualArchetype[]
  menuButtonTones: readonly SidebarMenuButtonTone[]
}

export const sidebarContract = {
  defaultSide: 'left',
  defaultVariant: 'sidebar',
  defaultCollapsible: 'offcanvas',
  defaultMenuButtonVariant: 'default',
  defaultMenuButtonSize: 'md',
  defaultMenuButtonTone: 'neutral',
  defaultMenuSubButtonSize: 'md',
  sides: sidebarSides,
  variants: sidebarVariants,
  collapsibles: sidebarCollapsibles,
  menuButtonVariants: sidebarMenuButtonVariants,
  menuButtonSizes: sidebarMenuButtonSizes,
  menuSubButtonSizes: sidebarMenuSubButtonSizes,
  states: sidebarStates,
  slots: sidebarSlots,
  visualArchetypes: sidebarVisualArchetypes,
  menuButtonTones: sidebarMenuButtonTones,
} satisfies SidebarContract
