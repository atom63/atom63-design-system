// Generated from the `contract` block of packages/design/components/item/component.json
// (through packages/ui-foundation/contracts/components/item.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Faithful to prod @atom63/ui item: the Item container has variant (default/outline/muted) + size
// (md/sm/xs); ItemMedia has its own variant (default/icon/image), and an image takes aspect
// (square/portrait/landscape, data-aspect): square is the default, portrait is 3:4 and landscape is
// 4:3, each on the size ramp's height. The DS recipe reads these off data-variant / data-size, and
// styles a row with aria-current or data-selected as current or selected. ItemGroup takes variant
// (default/inset): inset is a rounded card with hairline dividers, the grouped settings list.
// ItemGroup surface (card/muted, data-surface) fills an inset group: card (the default) is the panel
// fill for a grey page, muted is the grey fill for a white page. A selected or current row follows
// tone (neutral/accent, data-tone): neutral is the muted fill with primary text, accent is the
// opt-in primary wash with accent text. tone destructive draws a row that does something
// irreversible (Sign out, Delete account) in the danger text color, its title and icons included;
// selected, it takes the neutral fill. unread (data-unread) marks a row the reader has not opened
// yet, as in an inbox: its title takes the strong weight and its ItemMeta leads with an accent dot.
// ItemMeta is a short trailing value on the title line (a time, a count), in secondary text.
// ItemMedia hue (one of the 18 category hues, data-hue) draws an icon media as a filled tile in that
// hue's subtle pair, the coloured settings tile. ItemGroupLabel and ItemGroupDescription are the
// caption above an inset group and the note below it.

export const itemVariants = ['default', 'outline', 'muted'] as const
export const itemSizes = ['md', 'sm', 'xs'] as const
export const itemTones = ['neutral', 'accent', 'destructive'] as const
export const itemMediaVariants = ['default', 'icon', 'image'] as const
export const itemMediaAspects = ['square', 'portrait', 'landscape'] as const
export const itemMediaHues = [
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
export const itemGroupVariants = ['default', 'inset'] as const
export const itemGroupSurfaces = ['card', 'muted'] as const
export const itemSlots = [
  'item-group',
  'item-group-label',
  'item-group-description',
  'item',
  'item-media',
  'item-content',
  'item-title',
  'item-meta',
  'item-description',
  'item-actions',
  'item-header',
  'item-footer',
  'item-separator',
] as const
export const itemStates = ['rest', 'hover', 'focus-visible', 'selected', 'current'] as const
export const itemVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type ItemVariant = (typeof itemVariants)[number]
export type ItemSize = (typeof itemSizes)[number]
export type ItemTone = (typeof itemTones)[number]
export type ItemMediaVariant = (typeof itemMediaVariants)[number]
export type ItemMediaAspect = (typeof itemMediaAspects)[number]
export type ItemMediaHue = (typeof itemMediaHues)[number]
export type ItemGroupVariant = (typeof itemGroupVariants)[number]
export type ItemGroupSurface = (typeof itemGroupSurfaces)[number]
export type ItemSlot = (typeof itemSlots)[number]
export type ItemState = (typeof itemStates)[number]
export type ItemVisualArchetype = (typeof itemVisualArchetypes)[number]

/** Earlier names of ItemSize values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const itemSizeAliases = { default: 'md' } as const satisfies Record<string, ItemSize>

/** @deprecated An earlier name of a value of ItemSize; use the value itemSizeAliases maps it to. */
export type ItemSizeAlias = keyof typeof itemSizeAliases

/** Earlier names of ItemState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const itemStateAliases = { focus: 'focus-visible' } as const satisfies Record<
  string,
  ItemState
>

/** @deprecated An earlier name of a value of ItemState; use the value itemStateAliases maps it to. */
export type ItemStateAlias = keyof typeof itemStateAliases

export interface ItemContract {
  defaultVariant: ItemVariant
  defaultSize: ItemSize
  defaultMediaVariant: ItemMediaVariant
  defaultMediaAspect: ItemMediaAspect
  defaultGroupVariant: ItemGroupVariant
  defaultGroupSurface: ItemGroupSurface
  defaultTone: ItemTone
  variants: readonly ItemVariant[]
  sizes: readonly ItemSize[]
  mediaVariants: readonly ItemMediaVariant[]
  mediaAspects: readonly ItemMediaAspect[]
  mediaHues: readonly ItemMediaHue[]
  slots: readonly ItemSlot[]
  states: readonly ItemState[]
  visualArchetypes: readonly ItemVisualArchetype[]
  groupVariants: readonly ItemGroupVariant[]
  groupSurfaces: readonly ItemGroupSurface[]
  tones: readonly ItemTone[]
}

export const itemContract = {
  defaultVariant: 'default',
  defaultSize: 'md',
  defaultMediaVariant: 'default',
  defaultMediaAspect: 'square',
  defaultGroupVariant: 'default',
  defaultGroupSurface: 'card',
  defaultTone: 'neutral',
  variants: itemVariants,
  sizes: itemSizes,
  mediaVariants: itemMediaVariants,
  mediaAspects: itemMediaAspects,
  mediaHues: itemMediaHues,
  slots: itemSlots,
  states: itemStates,
  visualArchetypes: itemVisualArchetypes,
  groupVariants: itemGroupVariants,
  groupSurfaces: itemGroupSurfaces,
  tones: itemTones,
} satisfies ItemContract
