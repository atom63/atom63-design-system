// Generated from the `contract` block of packages/design/components/mdx-mermaid/component.json
// (through packages/ui-foundation/contracts/components/mdx-mermaid.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// An MDX Mermaid diagram: rendered source in a Frame with zoom and pan.

export const mdxMermaidStates = ['focus-visible', 'rest'] as const
export const mdxMermaidSlots = ['mdx-mermaid'] as const
export const mdxMermaidVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type MdxMermaidState = (typeof mdxMermaidStates)[number]
export type MdxMermaidSlot = (typeof mdxMermaidSlots)[number]
export type MdxMermaidVisualArchetype = (typeof mdxMermaidVisualArchetypes)[number]

export interface MdxMermaidContract {
  states: readonly MdxMermaidState[]
  slots: readonly MdxMermaidSlot[]
  visualArchetypes: readonly MdxMermaidVisualArchetype[]
}

export const mdxMermaidContract = {
  states: mdxMermaidStates,
  slots: mdxMermaidSlots,
  visualArchetypes: mdxMermaidVisualArchetypes,
} satisfies MdxMermaidContract
