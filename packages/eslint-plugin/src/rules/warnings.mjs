/**
 * Rules over the vibe measures' Button warnings (`src/core/warnings.mjs`):
 * patterns that are not wrong but usually unintended. Warnings by default.
 */
import { defineRule } from '../lib/define.mjs'
import { warningsOf } from '../lib/scans.mjs'

/** @param {string} warning */
const fromWarnings = warning => sourceCode =>
  warningsOf(sourceCode)
    .filter(found => found.rule === warning)
    .map(found => ({ line: found.line }))

export const singlePrimary = defineRule({
  type: 'suggestion',
  description: 'Give a view at most one primary Button.',
  message:
    'This is the second `variant="primary"` Button in the file. Keep one primary action per view; make the others `default`, `outline` or `ghost`.',
  find: fromWarnings('multiple-primary'),
})

export const ghostNeedsTone = defineRule({
  type: 'suggestion',
  description: 'Draw secondary ghost Buttons with tone="muted".',
  message:
    'A `variant="ghost"` Button with no `tone`. Secondary actions in toolbars, rows and card headers take `tone="muted"`, which rests in the secondary text color.',
  find: fromWarnings('ghost-without-tone'),
})
