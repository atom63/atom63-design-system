// Generated from the `contract` block of packages/design/components/frame/component.json
// (through packages/ui-foundation/contracts/components/frame.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

// Faithful to prod @atom63/ui frame.tsx — an OS-style window/flyout chrome: an outer "tray" surface
// wrapping inner "panel" surfaces, with a shared border weight. Prod modeled this with `cva`; here
// the variant unions live in the foundation and the recipe keys off data-* attributes (badge/button
// pattern). Chrome is tray (outer) + panel (inner). `variant` is a named tray+panel PRESET; `tray` /
// `panel` override the preset surface; The tray is a well: it draws the one edge, and its panels
// separate from it by fill, so `border` rings the tray only (default `off`), and only a `card` or
// `background` tray: a `muted` tray's fill is already its edge. A panel takes a ring only from its
// own `border`.

// Named tray+panel pairs (prod FRAME_PRESETS).
export const frameVariants = ['muted-background', 'muted-card'] as const
export const frameTrays = ['muted', 'card', 'background'] as const
export const framePanelSurfaces = ['background', 'card', 'muted', 'none'] as const
export const frameBorders = ['off', 'subtle', 'strong'] as const
export const frameSlots = [
  'frame',
  'frame-panel',
  'frame-panel-header',
  'frame-panel-title',
  'frame-panel-description',
  'frame-panel-footer',
] as const
export const frameStates = ['rest', 'border-off', 'border-subtle', 'border-strong'] as const
export const frameVisualArchetypes = ['surface'] as const satisfies readonly VisualArchetypeId[]

export type FrameVariant = (typeof frameVariants)[number]
export type FrameTray = (typeof frameTrays)[number]
export type FramePanelSurface = (typeof framePanelSurfaces)[number]
export type FrameBorder = (typeof frameBorders)[number]
export type FrameSlot = (typeof frameSlots)[number]
export type FrameState = (typeof frameStates)[number]
export type FrameVisualArchetype = (typeof frameVisualArchetypes)[number]

/** Earlier names of FrameState values, each mapped to the value that replaced it. Kept until a breaking release; components that take the value as a prop still accept them. */
export const frameStateAliases = { default: 'rest' } as const satisfies Record<string, FrameState>

/** @deprecated An earlier name of a value of FrameState; use the value frameStateAliases maps it to. */
export type FrameStateAlias = keyof typeof frameStateAliases

/** Preset → {tray, panel} surface pair. Mirrors prod FRAME_PRESETS. */
export const framePresets = {
  'muted-background': { tray: 'muted', panel: 'background' },
  'muted-card': { tray: 'muted', panel: 'card' },
} satisfies Record<FrameVariant, { tray: FrameTray; panel: FramePanelSurface }>

export interface FrameContract {
  defaultVariant: FrameVariant
  defaultBorder: FrameBorder
  variants: readonly FrameVariant[]
  trays: readonly FrameTray[]
  panelSurfaces: readonly FramePanelSurface[]
  borders: readonly FrameBorder[]
  slots: readonly FrameSlot[]
  states: readonly FrameState[]
  visualArchetypes: readonly FrameVisualArchetype[]
  presets: typeof framePresets
}

export const frameContract = {
  defaultVariant: 'muted-background',
  defaultBorder: 'off',
  variants: frameVariants,
  trays: frameTrays,
  panelSurfaces: framePanelSurfaces,
  borders: frameBorders,
  slots: frameSlots,
  states: frameStates,
  visualArchetypes: frameVisualArchetypes,
  presets: framePresets,
} satisfies FrameContract
