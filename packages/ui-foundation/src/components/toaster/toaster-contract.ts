// Generated from the `contract` block of packages/design/components/toaster/component.json
// (through packages/ui-foundation/contracts/components/toaster.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// `default` is a card on the overlay surface with the icon before the message; `inverse` is a
// compact pill in the inverse colours (dark on a light app, light on a dark one) with the icon after
// the message for a short status such as Scheduling message…. The tones are not a Toaster prop: each
// maps to the function that raises the toast, toast() for neutral and toast.info, toast.success,
// toast.warning, toast.error and toast.loading for the rest. A toned toast sits on the overlay fill
// like a neutral one, its icon in the status colour. The tints are not a Toaster prop either:
// `status` lays the status tint of the tone over the fill and the edge, for every toast with
// Sonner’s richColors on the Toaster or for one toast in its options.

export const toasterVariants = ['default', 'inverse'] as const
export const toasterStates = ['visible', 'dismissing', 'reduced-motion'] as const
export const toasterTones = ['neutral', 'info', 'success', 'warning', 'error', 'loading'] as const
export const toasterSlots = ['toaster', 'toast', 'toast-icon', 'toast-message'] as const
export const toasterVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]
export const toasterTints = ['none', 'status'] as const

export type ToasterVariant = (typeof toasterVariants)[number]
export type ToasterState = (typeof toasterStates)[number]
export type ToasterTone = (typeof toasterTones)[number]
export type ToasterSlot = (typeof toasterSlots)[number]
export type ToasterVisualArchetype = (typeof toasterVisualArchetypes)[number]
export type ToasterTint = (typeof toasterTints)[number]

/** Earlier names of ToasterTone values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const toasterToneAliases = { default: 'neutral' } as const satisfies Record<
  string,
  ToasterTone
>

/** @deprecated An earlier name of a value of ToasterTone; use the value toasterToneAliases maps it to. */
export type ToasterToneAlias = keyof typeof toasterToneAliases

export interface ToasterContract {
  defaultVariant: ToasterVariant
  variants: readonly ToasterVariant[]
  slots: readonly ToasterSlot[]
  states: readonly ToasterState[]
  tones: readonly ToasterTone[]
  visualArchetypes: readonly ToasterVisualArchetype[]
  tints: readonly ToasterTint[]
}

export const toasterContract = {
  defaultVariant: 'default',
  variants: toasterVariants,
  slots: toasterSlots,
  states: toasterStates,
  tones: toasterTones,
  visualArchetypes: toasterVisualArchetypes,
  tints: toasterTints,
} satisfies ToasterContract
