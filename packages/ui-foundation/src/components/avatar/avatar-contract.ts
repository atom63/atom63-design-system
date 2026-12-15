// Generated from the `contract` block of packages/design/components/avatar/component.json
// (through packages/ui-foundation/contracts/components/avatar.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The fallback holds initials or one icon (an assistant's sparkle, an app glyph) in a filled circle,
// neutral by default or tinted with one of the category hues (a workspace or app mark, initials told
// apart by colour); an icon is drawn at the control icon size for the size step. A ring marks a
// story or new activity: unseen draws --a63-avatar-ring-fill (the accent unless a product sets it,
// for example to a gradient of the category palette) set off from the face by a gap of the page
// surface; seen draws a thin border-coloured ring.

export const avatarSizes = ['xs', 'sm', 'md', 'lg'] as const
export const avatarShapes = ['circle', 'square'] as const
export const avatarStates = ['loading', 'loaded', 'fallback'] as const
export const avatarCompositions = ['standalone', 'badge', 'group'] as const
export const avatarRings = ['unseen', 'seen'] as const
export const avatarHues = [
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
export const avatarSlots = [
  'avatar',
  'avatar-image',
  'avatar-fallback',
  'avatar-badge',
  'avatar-group',
  'avatar-group-count',
] as const
export const avatarVisualArchetypes = ['marker'] as const satisfies readonly VisualArchetypeId[]

export type AvatarSize = (typeof avatarSizes)[number]
export type AvatarShape = (typeof avatarShapes)[number]
export type AvatarState = (typeof avatarStates)[number]
export type AvatarComposition = (typeof avatarCompositions)[number]
export type AvatarRing = (typeof avatarRings)[number]
export type AvatarHue = (typeof avatarHues)[number]
export type AvatarSlot = (typeof avatarSlots)[number]
export type AvatarVisualArchetype = (typeof avatarVisualArchetypes)[number]

/** Earlier names of AvatarSize values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const avatarSizeAliases = { default: 'md' } as const satisfies Record<string, AvatarSize>

/** @deprecated An earlier name of a value of AvatarSize; use the value avatarSizeAliases maps it to. */
export type AvatarSizeAlias = keyof typeof avatarSizeAliases

export interface AvatarContract {
  defaultShape: AvatarShape
  defaultSize: AvatarSize
  compositions: readonly AvatarComposition[]
  hues: readonly AvatarHue[]
  rings: readonly AvatarRing[]
  shapes: readonly AvatarShape[]
  sizes: readonly AvatarSize[]
  slots: readonly AvatarSlot[]
  states: readonly AvatarState[]
  visualArchetypes: readonly AvatarVisualArchetype[]
}

export const avatarContract = {
  defaultShape: 'circle',
  defaultSize: 'md',
  compositions: avatarCompositions,
  hues: avatarHues,
  rings: avatarRings,
  shapes: avatarShapes,
  sizes: avatarSizes,
  slots: avatarSlots,
  states: avatarStates,
  visualArchetypes: avatarVisualArchetypes,
} satisfies AvatarContract
