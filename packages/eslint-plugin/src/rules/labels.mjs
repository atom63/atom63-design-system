/**
 * Accessible names for icon-only controls (`src/core/labels.mjs`).
 */
import { defineRule } from '../lib/define.mjs'
import { unlabelledOf } from '../lib/scans.mjs'

export const iconButtonLabel = defineRule({
  description: 'Give every icon-only control an accessible name.',
  message:
    'This icon-only control has no accessible name, so a screen reader announces only "button". Add `aria-label` (or `aria-labelledby`), or put visually hidden text inside it.',
  find: sourceCode => unlabelledOf(sourceCode).map(found => ({ line: found.line })),
})
