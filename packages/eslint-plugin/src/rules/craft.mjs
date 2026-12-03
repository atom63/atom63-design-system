/**
 * The `check:craft` rules for TS/TSX (`src/core/craft.mjs`), held to the public
 * token tier as a consumer's code is. Stylesheets stay with `check:craft`: no
 * JS linter reads CSS.
 */
import { defineRule } from '../lib/define.mjs'
import { nearestPublic } from '../lib/data.mjs'
import { craftOf } from '../lib/scans.mjs'

/** @param {string} craftRule @param {(match: string) => Record<string, string>} [data] */
const fromCraft =
  (craftRule, data = match => ({ match })) =>
  sourceCode =>
    craftOf(sourceCode)
      .filter(violation => violation.rule === craftRule)
      .map(violation => ({ line: violation.line, data: data(violation.match) }))

export const rawColor = defineRule({
  description: 'Take color from --a63-* tokens, not literals or the Tailwind palette.',
  message:
    '`{{match}}` is a literal or palette color, which ignores the theme, brand and mode. Use a `--a63-*` color role (`atom63 token <words>`).',
  find: fromCraft('raw-color'),
})

export const physicalProperties = defineRule({
  description: 'Use logical directions so layouts mirror in right-to-left languages.',
  message:
    '`{{match}}` uses a physical direction. Use its logical form (`ps-`/`pe-`, `ms-`/`me-`, `start-`/`end-`, `text-start`, `border-s`) so the layout mirrors in right-to-left languages.',
  find: fromCraft('physical-properties'),
})

export const focusVisible = defineRule({
  description: 'Draw focus styles on :focus-visible, not :focus.',
  message: '`{{match}}` styles `:focus`, so a pointer press leaves a ring. Use `focus-visible:`.',
  find: fromCraft('focus-visible'),
})

export const focusRingOutline = defineRule({
  description: 'Draw focus rings as an outline, not a box-shadow ring.',
  message:
    '`{{match}}` draws the focus ring as a box-shadow, which a later shadow replaces and forced-colors mode drops. Use `focus-visible:outline-*`.',
  find: fromCraft('focus-ring-outline'),
})

export const modeBranch = defineRule({
  description: 'Do not branch on light or dark mode; tokens follow the mode.',
  message:
    '`{{match}}` sets a value for one mode at the call site. Use a token that follows the mode, theme and brand instead.',
  find: fromCraft('mode-branch'),
})

export const unknownToken = defineRule({
  description: 'Read only --a63-* tokens that exist.',
  message:
    '`{{match}}` is not a design-system token, so it resolves to nothing. Look the name up with `atom63 token`.',
  find: fromCraft('unknown-token'),
})

export const tokenRole = defineRule({
  description: 'Paint text with --a63-text-* tokens and backgrounds with fill tokens.',
  message:
    '`{{match}}` paints a token outside its role (a fill as text, or a text color as a background), which can fail contrast. Use `--a63-text-*` for text and fill tokens for backgrounds.',
  find: fromCraft('token-role'),
})

export const internalToken = defineRule({
  description: 'Read and set only public tokens.',
  message: '`{{match}}` is an internal token, which can change in any release.{{hint}}',
  find: fromCraft('internal-token', match => {
    const nearest = nearestPublic[match.replace(/:$/, '')]
    return {
      match,
      hint: nearest ? ` Use \`${nearest}\`.` : ' Use a public token (`atom63 token`).',
    }
  }),
})

export const internalPrimitive = defineRule({
  description:
    'Read and set only public tokens: the --color-*, --z-layer-*, --duration-* and other primitives are internal.',
  message:
    '`{{match}}` is an internal primitive, which can change in any release.{{hint}} This warning becomes `internal-token` in the next major.',
  find: fromCraft('internal-primitive', match => {
    const nearest = nearestPublic[match.replace(/:$/, '')]
    return {
      match,
      hint: nearest
        ? ` Use \`${nearest}\`.`
        : ' Use a public `--a63-*` role or its utility (`atom63 token <words>`).',
    }
  }),
})

export const gridColumns = defineRule({
  description: 'Give a grid its column tracks, so its content cannot widen it.',
  message:
    '`{{match}}` has no base column template, so its one implicit column sizes to its content and a wide image or long word widens the page (WebKit on iPhone does this even with `max-width: 100%`). Add `grid-cols-1` (`minmax(0, 1fr)`) or another `grid-cols-*` at the base.',
  find: fromCraft('grid-columns'),
})
