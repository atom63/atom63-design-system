// Generated from the `contract` block of packages/design/components/section-header/component.json
// (through packages/ui-foundation/contracts/components/section-header.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// SectionHeader: a title and an optional description in six typographic variants, aligned to the
// start, the centre or the end.

export const sectionHeaderVariants = [
  'display',
  'primary',
  'secondary',
  'muted',
  'subtle',
  'label',
] as const
export const sectionHeaderAligns = ['start', 'center', 'end'] as const
export const sectionHeaderSlots = [
  'section-header',
  'section-header-title',
  'section-header-description',
] as const
export const sectionHeaderVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type SectionHeaderVariant = (typeof sectionHeaderVariants)[number]
export type SectionHeaderAlign = (typeof sectionHeaderAligns)[number]
export type SectionHeaderSlot = (typeof sectionHeaderSlots)[number]
export type SectionHeaderVisualArchetype = (typeof sectionHeaderVisualArchetypes)[number]

export interface SectionHeaderContract {
  defaultVariant: SectionHeaderVariant
  defaultAlign: SectionHeaderAlign
  variants: readonly SectionHeaderVariant[]
  aligns: readonly SectionHeaderAlign[]
  slots: readonly SectionHeaderSlot[]
  visualArchetypes: readonly SectionHeaderVisualArchetype[]
}

export const sectionHeaderContract = {
  defaultVariant: 'primary',
  defaultAlign: 'start',
  variants: sectionHeaderVariants,
  aligns: sectionHeaderAligns,
  slots: sectionHeaderSlots,
  visualArchetypes: sectionHeaderVisualArchetypes,
} satisfies SectionHeaderContract
