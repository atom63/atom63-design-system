// Generated from the `contract` block of packages/design/components/window/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The window of @atom63/ui-react/desktop: a title bar, the system’s controls, the app’s menus and a
// body.

export const windowControlStyles = ['traffic', 'caption'] as const
export const windowStates = [
  'front',
  'inactive',
  'maximized',
  'hover',
  'pressed',
  'focus-visible',
] as const
export const windowSlots = [
  'window',
  'window-title-bar',
  'window-title',
  'window-controls',
  'window-control',
  'window-menu-bar',
  'window-sidebar',
  'window-body',
] as const
export const windowVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type WindowControlStyle = (typeof windowControlStyles)[number]
export type WindowState = (typeof windowStates)[number]
export type WindowSlot = (typeof windowSlots)[number]
export type WindowVisualArchetype = (typeof windowVisualArchetypes)[number]

export interface WindowContract {
  controlStyles: readonly WindowControlStyle[]
  slots: readonly WindowSlot[]
  states: readonly WindowState[]
  visualArchetypes: readonly WindowVisualArchetype[]
}

export const windowContract = {
  controlStyles: windowControlStyles,
  slots: windowSlots,
  states: windowStates,
  visualArchetypes: windowVisualArchetypes,
} satisfies WindowContract
