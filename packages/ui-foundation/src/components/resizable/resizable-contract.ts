// Generated from the `contract` block of packages/design/components/resizable/component.json
// (through packages/ui-foundation/contracts/components/resizable.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const resizableOrientations = ['horizontal', 'vertical'] as const
export const resizableVariants = ['line', 'grip'] as const
export const resizableStates = ['rest', 'hover', 'focus-visible', 'dragging', 'disabled'] as const
export const resizableSlots = [
  'resizable-panel-group',
  'resizable-panel',
  'resizable-handle',
  'resizable-handle-grip',
] as const
export const resizableVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type ResizableOrientation = (typeof resizableOrientations)[number]
export type ResizableVariant = (typeof resizableVariants)[number]
export type ResizableState = (typeof resizableStates)[number]
export type ResizableSlot = (typeof resizableSlots)[number]
export type ResizableVisualArchetype = (typeof resizableVisualArchetypes)[number]

/** Earlier names of ResizableState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const resizableStateAliases = { idle: 'rest' } as const satisfies Record<
  string,
  ResizableState
>

/** @deprecated An earlier name of a value of ResizableState; use the value resizableStateAliases maps it to. */
export type ResizableStateAlias = keyof typeof resizableStateAliases

export interface ResizableContract {
  defaultOrientation: ResizableOrientation
  orientations: readonly ResizableOrientation[]
  variants: readonly ResizableVariant[]
  states: readonly ResizableState[]
  slots: readonly ResizableSlot[]
  visualArchetypes: readonly ResizableVisualArchetype[]
}

export const resizableContract = {
  defaultOrientation: 'horizontal',
  orientations: resizableOrientations,
  variants: resizableVariants,
  states: resizableStates,
  slots: resizableSlots,
  visualArchetypes: resizableVisualArchetypes,
} satisfies ResizableContract
