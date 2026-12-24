// Generated from the `contract` block of packages/design/components/appearance-panel/component.json
// (through packages/ui-foundation/contracts/components/appearance-panel.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The personalization sections, each a title over its control, with a preview card for each choice.

export const appearancePanelFonts = ['theme', 'sans', 'serif', 'mono', 'pixel'] as const
export const appearancePanelTypeScales = ['compact', 'normal', 'comfortable', 'large'] as const
export const appearancePanelRadii = ['theme', 'none', 'subtle', 'default', 'round'] as const
export const appearancePanelSlots = [
  'appearance-panel',
  'appearance-section',
  'appearance-section-value',
  'appearance-mode-preview',
  'appearance-font-preview',
  'appearance-type-scale-preview',
  'appearance-radius-preview',
  'appearance-theme-preview',
] as const
export const appearancePanelVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type AppearancePanelFont = (typeof appearancePanelFonts)[number]
export type AppearancePanelTypeScale = (typeof appearancePanelTypeScales)[number]
export type AppearancePanelRadii = (typeof appearancePanelRadii)[number]
export type AppearancePanelSlot = (typeof appearancePanelSlots)[number]
export type AppearancePanelVisualArchetype = (typeof appearancePanelVisualArchetypes)[number]

export interface AppearancePanelContract {
  defaultFont: AppearancePanelFont
  defaultTypeScale: AppearancePanelTypeScale
  defaultRadius: AppearancePanelRadii
  fonts: readonly AppearancePanelFont[]
  typeScales: readonly AppearancePanelTypeScale[]
  radii: readonly AppearancePanelRadii[]
  slots: readonly AppearancePanelSlot[]
  visualArchetypes: readonly AppearancePanelVisualArchetype[]
}

export const appearancePanelContract = {
  defaultFont: 'theme',
  defaultTypeScale: 'normal',
  defaultRadius: 'theme',
  fonts: appearancePanelFonts,
  typeScales: appearancePanelTypeScales,
  radii: appearancePanelRadii,
  slots: appearancePanelSlots,
  visualArchetypes: appearancePanelVisualArchetypes,
} satisfies AppearancePanelContract
