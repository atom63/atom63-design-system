/**
 * Complete compositions, from each contract's `composition.requiredParts`
 * (`src/core/composition.mjs`).
 */
import { findIncompleteCompositions } from '../core/composition.mjs'
import { requiredParts } from '../lib/data.mjs'
import { defineRule, perFile } from '../lib/define.mjs'

const incompleteOf = perFile(text => findIncompleteCompositions(text, requiredParts))

export const completeComposition = defineRule({
  description: 'Include every part a component’s contract requires.',
  message: 'This `{{within}}` has no `{{part}}` inside it. {{reason}}',
  find: sourceCode =>
    incompleteOf(sourceCode).map(found => ({
      line: found.line,
      data: { within: found.within, part: found.part, reason: found.reason },
    })),
})
