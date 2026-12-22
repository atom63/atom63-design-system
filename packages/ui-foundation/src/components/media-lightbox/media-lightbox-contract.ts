// Generated from the `contract` block of packages/design/components/media-lightbox/component.json
// (through packages/ui-foundation/contracts/components/media-lightbox.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The full-screen gallery viewer and the on-media chrome it floats over the photo.

export const mediaLightboxSlots = [
  'media-lightbox',
  'media-lightbox-toolbar',
  'media-lightbox-actions',
  'media-lightbox-backdrop',
  'media-lightbox-strip',
  'media-lightbox-thumbnails',
  'media-lightbox-error',
  'media-lightbox-retry',
] as const
export const mediaLightboxStates = [
  'rest',
  'hover',
  'selected',
  'focus-visible',
  'disabled',
  'paging',
] as const
export const mediaLightboxVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MediaLightboxSlot = (typeof mediaLightboxSlots)[number]
export type MediaLightboxState = (typeof mediaLightboxStates)[number]
export type MediaLightboxVisualArchetype = (typeof mediaLightboxVisualArchetypes)[number]

export interface MediaLightboxContract {
  slots: readonly MediaLightboxSlot[]
  states: readonly MediaLightboxState[]
  visualArchetypes: readonly MediaLightboxVisualArchetype[]
}

export const mediaLightboxContract = {
  slots: mediaLightboxSlots,
  states: mediaLightboxStates,
  visualArchetypes: mediaLightboxVisualArchetypes,
} satisfies MediaLightboxContract
