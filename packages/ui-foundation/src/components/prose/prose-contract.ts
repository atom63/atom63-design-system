// Generated from the `contract` block of packages/design/components/prose/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const proseSizes = ['sm', 'md', 'lg'] as const
export const proseSlots = ['prose'] as const
export const proseStates = ['rest', 'hover', 'focus-visible'] as const
export const proseVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type ProseSize = (typeof proseSizes)[number]
export type ProseSlot = (typeof proseSlots)[number]
export type ProseState = (typeof proseStates)[number]
export type ProseVisualArchetype = (typeof proseVisualArchetypes)[number]

export interface ProseContract {
  defaultSize: ProseSize
  sizes: readonly ProseSize[]
  slots: readonly ProseSlot[]
  states: readonly ProseState[]
  visualArchetypes: readonly ProseVisualArchetype[]
}

export const proseContract = {
  defaultSize: 'md',
  sizes: proseSizes,
  slots: proseSlots,
  states: proseStates,
  visualArchetypes: proseVisualArchetypes,
} satisfies ProseContract
