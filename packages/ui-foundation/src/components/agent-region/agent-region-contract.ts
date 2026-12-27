// Generated from the `contract` block of packages/design/components/agent-region/component.json
// by scripts/generate-component-contracts.mjs. Do not edit; change the source and run
// `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// The part of a page an agent works in. A marker in its own colour goes to the element the agent is
// on, and a press or a key from the person tells the host to stop the agent.

export const agentRegionSlots = [
  'agent-region',
  'agent-region-marker',
  'agent-region-label',
] as const
export const agentRegionStates = ['rest', 'working'] as const
export const agentRegionVisualArchetypes = [
  'marker',
] as const satisfies readonly VisualArchetypeId[]

export type AgentRegionSlot = (typeof agentRegionSlots)[number]
export type AgentRegionState = (typeof agentRegionStates)[number]
export type AgentRegionVisualArchetype = (typeof agentRegionVisualArchetypes)[number]

export interface AgentRegionContract {
  slots: readonly AgentRegionSlot[]
  states: readonly AgentRegionState[]
  visualArchetypes: readonly AgentRegionVisualArchetype[]
}

export const agentRegionContract = {
  slots: agentRegionSlots,
  states: agentRegionStates,
  visualArchetypes: agentRegionVisualArchetypes,
} satisfies AgentRegionContract
