// Generated from the `contract` block of packages/design/components/card/component.json
// (through packages/ui-foundation/contracts/components/card.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const cardVariants = [
  'default',
  'filled',
  'elevated',
  'ghost',
  'interactive',
  'overlay',
] as const
export const cardPaddings = ['none', 'sm', 'md', 'lg'] as const
export const cardContentPaddings = ['none', 'xs', 'sm', 'md', 'lg'] as const
export const cardLineClamps = [1, 2, 3] as const
export const cardLabelTones = ['neutral', 'muted'] as const
export const cardTitleSizes = ['md', 'lg'] as const
export const cardSlots = [
  'card',
  'card-header',
  'card-label',
  'card-media',
  'card-media-overlay',
  'card-media-overlay-image',
  'card-media-overlay-scrim',
  'card-media-overlay-top-end',
  'card-media-overlay-top-right',
  'card-media-overlay-bottom',
  'card-media-overlay-icon-button',
  'card-content',
  'card-title',
  'card-description',
  'card-tags',
  'card-footer',
  'card-action',
  'card-cursor-label',
] as const
export const cardStates = [
  'rest',
  'hover',
  'pressed',
  'focus-visible',
  'interactive',
  'cursor-active',
] as const
export const cardVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]
export const cardFooterVariants = ['default', 'bare'] as const

export type CardVariant = (typeof cardVariants)[number]
export type CardPadding = (typeof cardPaddings)[number]
export type CardContentPadding = (typeof cardContentPaddings)[number]
export type CardLineClamp = (typeof cardLineClamps)[number]
export type CardLabelTone = (typeof cardLabelTones)[number]
export type CardTitleSize = (typeof cardTitleSizes)[number]
export type CardSlot = (typeof cardSlots)[number]
export type CardState = (typeof cardStates)[number]
export type CardVisualArchetype = (typeof cardVisualArchetypes)[number]
export type CardFooterVariant = (typeof cardFooterVariants)[number]

export interface CardContract {
  defaultVariant: CardVariant
  defaultLabelTone: CardLabelTone
  defaultTitleSize: CardTitleSize
  defaultFooterVariant: CardFooterVariant
  variants: readonly CardVariant[]
  paddings: readonly CardPadding[]
  contentPaddings: readonly CardContentPadding[]
  lineClamps: readonly CardLineClamp[]
  labelTones: readonly CardLabelTone[]
  titleSizes: readonly CardTitleSize[]
  slots: readonly CardSlot[]
  states: readonly CardState[]
  visualArchetypes: readonly CardVisualArchetype[]
  footerVariants: readonly CardFooterVariant[]
}

export const cardContract = {
  defaultVariant: 'default',
  defaultLabelTone: 'neutral',
  defaultTitleSize: 'md',
  defaultFooterVariant: 'default',
  variants: cardVariants,
  paddings: cardPaddings,
  contentPaddings: cardContentPaddings,
  lineClamps: cardLineClamps,
  labelTones: cardLabelTones,
  titleSizes: cardTitleSizes,
  slots: cardSlots,
  states: cardStates,
  visualArchetypes: cardVisualArchetypes,
  footerVariants: cardFooterVariants,
} satisfies CardContract
