// Generated from the `contract` block of packages/design/components/portal-container/component.json
// (through packages/ui-foundation/contracts/components/portal-container.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const portalContainerTargets = ['element', 'shadow-root', 'null', 'undefined'] as const
export const portalContainerStates = ['unprovided', 'pending', 'resolved'] as const
export const portalContainerVisualArchetypes = [] as const satisfies readonly VisualArchetypeId[]

export type PortalContainerTarget = (typeof portalContainerTargets)[number]
export type PortalContainerState = (typeof portalContainerStates)[number]

export interface PortalContainerContract {
  states: readonly PortalContainerState[]
  targets: readonly PortalContainerTarget[]
  visualArchetypes: readonly VisualArchetypeId[]
}

export const portalContainerContract = {
  states: portalContainerStates,
  targets: portalContainerTargets,
  visualArchetypes: portalContainerVisualArchetypes,
} satisfies PortalContainerContract
