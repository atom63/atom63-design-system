// Generated from the `contract` block of packages/design/components/ui-provider/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The root scope of an Atom63 app and the text it gives everything inside.

export const uiProviderVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type UiProviderVisualArchetype = (typeof uiProviderVisualArchetypes)[number]

export interface UiProviderContract {
  visualArchetypes: readonly UiProviderVisualArchetype[]
}

export const uiProviderContract = {
  visualArchetypes: uiProviderVisualArchetypes,
} satisfies UiProviderContract
