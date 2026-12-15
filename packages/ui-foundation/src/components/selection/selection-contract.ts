// Generated from packages/design/contracts/shared/selection.json
// (through packages/ui-foundation/contracts/shared/selection.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

// Shared value-token slots for every selection control (Switch, Checkbox, Radio). The recipes read
// these `--a63-selection-*` tokens at the use-site; this list is the SSOT for what the selection
// archetype exposes.
export const selectionTokenSlots = [
  'selection.accent',
  'selection.accentForeground',
  'selection.trackOff',
  'selection.border',
  'selection.thumb',
  'selection.focusRing',
] as const

export type SelectionTokenSlot = (typeof selectionTokenSlots)[number]
