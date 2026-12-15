// Generated from the `contract` block of packages/design/components/copy-button/component.json
// (through packages/ui-foundation/contracts/components/copy-button.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const copyButtonVariants = ['ghost', 'outline', 'secondary'] as const
export const copyButtonSizePairs = [
  { icon: 'icon-xs', label: 'xs' },
  { icon: 'icon-sm', label: 'sm' },
  { icon: 'icon', label: 'md' },
  { icon: 'icon-lg', label: 'lg' },
  { icon: 'icon-xl', label: 'xl' },
] as const
export const copyButtonSizes = copyButtonSizePairs.flatMap(pair => [pair.icon, pair.label])
export const copyButtonSlots = [
  'button',
  'button-label',
  'copy-button-swap',
  'copy-button-item',
  'animated-check',
] as const
export const copyButtonStates = ['rest', 'hover', 'pressed', 'focus-visible', 'copied'] as const
export const copyButtonVisualArchetypes = ['action'] as const satisfies readonly VisualArchetypeId[]

export type CopyButtonVariant = (typeof copyButtonVariants)[number]
export type CopyButtonSize = (typeof copyButtonSizes)[number]
export type CopyButtonSlot = (typeof copyButtonSlots)[number]
export type CopyButtonState = (typeof copyButtonStates)[number]
export type CopyButtonVisualArchetype = (typeof copyButtonVisualArchetypes)[number]

export interface CopyButtonContract {
  defaultIconSize: CopyButtonSize
  defaultLabelSize: CopyButtonSize
  sizePairs: typeof copyButtonSizePairs
  sizes: readonly CopyButtonSize[]
  slots: readonly CopyButtonSlot[]
  states: readonly CopyButtonState[]
  variants: readonly CopyButtonVariant[]
  visualArchetypes: readonly CopyButtonVisualArchetype[]
}

export const copyButtonContract = {
  defaultIconSize: 'icon-sm',
  defaultLabelSize: 'sm',
  sizePairs: copyButtonSizePairs,
  sizes: copyButtonSizes,
  slots: copyButtonSlots,
  states: copyButtonStates,
  variants: copyButtonVariants,
  visualArchetypes: copyButtonVisualArchetypes,
} satisfies CopyButtonContract
