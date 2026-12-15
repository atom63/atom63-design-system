// Generated from the `contract` block of packages/design/components/carousel/component.json
// (through packages/ui-foundation/contracts/components/carousel.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const carouselOrientations = ['horizontal', 'vertical'] as const
// The look of the page dots. `dot` draws every page as a small round dot and marks the current one
// by colour alone, as UIPageControl does; `pill` stretches the current dot into a pill.
export const carouselDotShapes = ['dot', 'pill'] as const
// The colours of the page dots. `neutral` marks the current dot in the primary text colour, `accent`
// in the primary action colour, and `on-media` draws white dots for a carousel of photos or video.
export const carouselDotTones = ['neutral', 'accent', 'on-media'] as const
export const carouselSlots = [
  'carousel',
  'carousel-content',
  'carousel-item',
  'carousel-previous',
  'carousel-next',
  'carousel-cursor',
  'carousel-dots',
  'carousel-dot',
] as const
export const carouselStates = [
  'rest',
  'hover',
  'focus-visible',
  'disabled',
  'current',
  'cursor-active',
  'can-scroll',
] as const
export const carouselVisualArchetypes = [
  'surface',
  'overlay',
  'action',
] as const satisfies readonly VisualArchetypeId[]

export type CarouselOrientation = (typeof carouselOrientations)[number]
export type CarouselDotShape = (typeof carouselDotShapes)[number]
export type CarouselDotTone = (typeof carouselDotTones)[number]
export type CarouselSlot = (typeof carouselSlots)[number]
export type CarouselState = (typeof carouselStates)[number]
export type CarouselVisualArchetype = (typeof carouselVisualArchetypes)[number]

export interface CarouselContract {
  defaultOrientation: CarouselOrientation
  orientations: readonly CarouselOrientation[]
  defaultDotShape: CarouselDotShape
  dotShapes: readonly CarouselDotShape[]
  defaultDotTone: CarouselDotTone
  dotTones: readonly CarouselDotTone[]
  slots: readonly CarouselSlot[]
  states: readonly CarouselState[]
  visualArchetypes: readonly CarouselVisualArchetype[]
}

export const carouselContract = {
  defaultOrientation: 'horizontal',
  orientations: carouselOrientations,
  defaultDotShape: 'dot',
  dotShapes: carouselDotShapes,
  defaultDotTone: 'neutral',
  dotTones: carouselDotTones,
  slots: carouselSlots,
  states: carouselStates,
  visualArchetypes: carouselVisualArchetypes,
} satisfies CarouselContract
