// Generated from the `contract` block of packages/design/components/file-dropzone/component.json
// (through packages/ui-foundation/contracts/components/file-dropzone.json and scripts/generate-component-contracts.mjs).
// Do not edit; change the source and run `pnpm generate:design`, then `pnpm --filter @atom63/ui-foundation generate:contracts`.

import type { VisualArchetypeId } from '../../visual-archetypes'

export const fileDropzoneOrientations = ['vertical', 'horizontal'] as const
export const fileDropzoneStates = [
  'rest',
  'hover',
  'focus-visible',
  'dragging',
  'busy',
  'invalid',
  'disabled',
] as const
export const fileDropzoneSlots = [
  'file-dropzone',
  'file-dropzone-icon',
  'file-dropzone-label',
  'file-dropzone-description',
  'file-dropzone-input',
] as const
export const fileDropzoneVisualArchetypes = [
  'field',
] as const satisfies readonly VisualArchetypeId[]

export type FileDropzoneOrientation = (typeof fileDropzoneOrientations)[number]
export type FileDropzoneState = (typeof fileDropzoneStates)[number]
export type FileDropzoneSlot = (typeof fileDropzoneSlots)[number]
export type FileDropzoneVisualArchetype = (typeof fileDropzoneVisualArchetypes)[number]

export interface FileDropzoneContract {
  defaultOrientation: FileDropzoneOrientation
  orientations: readonly FileDropzoneOrientation[]
  slots: readonly FileDropzoneSlot[]
  states: readonly FileDropzoneState[]
  visualArchetypes: readonly FileDropzoneVisualArchetype[]
}

export const fileDropzoneContract = {
  defaultOrientation: 'vertical',
  orientations: fileDropzoneOrientations,
  slots: fileDropzoneSlots,
  states: fileDropzoneStates,
  visualArchetypes: fileDropzoneVisualArchetypes,
} satisfies FileDropzoneContract
