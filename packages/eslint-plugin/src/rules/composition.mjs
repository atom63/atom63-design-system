/**
 * Complete compositions, from each contract's `composition.requiredParts`
 * (`src/core/composition.mjs`), and parts placed inside the root their recipe
 * styles them under (`src/core/part-placement.mjs`).
 */
import { findIncompleteCompositions } from '../core/composition.mjs'
import { findMisplacedParts } from '../core/part-placement.mjs'
import { requiredParts, scopedParts } from '../lib/data.mjs'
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

const misplacedOf = perFile(text => findMisplacedParts(text, scopedParts))

export const partWithinRoot = defineRule({
  description: 'Place each part inside the root its recipe styles it under.',
  message:
    '`{{part}}` is styled only inside `{{within}}`, and here it sits in `{{host}}`, so it renders unstyled. Compose it inside `{{within}}`; when the dialog belongs to one region, use the root’s `container` instead of building your own popup.',
  find: sourceCode =>
    misplacedOf(sourceCode).map(found => ({
      line: found.line,
      data: { part: found.part, within: found.within, host: found.host },
    })),
})
