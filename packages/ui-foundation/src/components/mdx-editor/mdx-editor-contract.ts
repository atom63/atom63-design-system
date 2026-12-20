// Generated from the `contract` block of packages/design/components/mdx-editor/component.json
// (through packages/ui-foundation/contracts/components/mdx-editor.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The MDX editor surfaces: the highlighted source view with its active band, the source editor, and
// the live preview notes.

export const mdxEditorStates = ['focus-visible', 'rest'] as const
export const mdxEditorSlots = ['mdx-editor'] as const
export const mdxEditorVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxEditorState = (typeof mdxEditorStates)[number]
export type MdxEditorSlot = (typeof mdxEditorSlots)[number]
export type MdxEditorVisualArchetype = (typeof mdxEditorVisualArchetypes)[number]

export interface MdxEditorContract {
  states: readonly MdxEditorState[]
  slots: readonly MdxEditorSlot[]
  visualArchetypes: readonly MdxEditorVisualArchetype[]
}

export const mdxEditorContract = {
  states: mdxEditorStates,
  slots: mdxEditorSlots,
  visualArchetypes: mdxEditorVisualArchetypes,
} satisfies MdxEditorContract
