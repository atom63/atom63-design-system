/**
 * The `check:craft` rules for TS/TSX (`src/core/craft.mjs`), held to the public
 * token tier as a consumer's code is. Stylesheets stay with `check:craft`: no
 * JS linter reads CSS.
 */
import { defineRule } from '../lib/define.mjs'
import { publicSuggestion } from '../lib/suggest.mjs'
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

/**
 * Findings for an internal-token rule, with a fix where a public token has the
 * same value. Only reads are fixed: setting the public token in place of the
 * internal one would reach every component that reads it.
 * @param {string} craftRule
 * @param {string} fallback
 */
const internalFindings = (craftRule, fallback) => sourceCode => {
  const seen = new Map()
  return craftOf(sourceCode)
    .filter(violation => violation.rule === craftRule)
    .map(violation => {
      const { hint, exact } = publicSuggestion(violation.match, fallback)
      const finding = { line: violation.line, data: { match: violation.match, hint } }
      if (!exact || violation.match.endsWith(':')) return finding
      /* The nth finding of this name on this line fixes its nth occurrence. */
      const key = `${violation.line} ${violation.match}`
      const nth = seen.get(key) ?? 0
      seen.set(key, nth + 1)
      const lineStart = sourceCode.getIndexFromLoc({ line: violation.line, column: 0 })
      const text = sourceCode.lines[violation.line - 1] ?? ''
      const pattern = new RegExp(`${violation.match.replace(/[-]/g, '\\-')}(?![\\w-])`, 'g')
      const occurrence = [...text.matchAll(pattern)][nth]
      if (!occurrence || occurrence.index === undefined) return finding
      const start = lineStart + occurrence.index
      return { ...finding, range: [start, start + violation.match.length], fix: exact }
    })
}

export const internalToken = defineRule({
  description: 'Read and set only public tokens.',
  message: '`{{match}}` is an internal token, which can change in any release.{{hint}}',
  fixable: 'code',
  find: internalFindings('internal-token', ' Use a public token (`atom63 token`).'),
})

export const internalPrimitive = defineRule({
  description:
    'Read and set only public tokens: the --color-*, --z-layer-*, --duration-* and other primitives are internal.',
  message:
    '`{{match}}` is an internal primitive, which can change in any release.{{hint}} This warning becomes `internal-token` in the next major.',
  fixable: 'code',
  find: internalFindings(
    'internal-primitive',
    ' Use a public `--a63-*` role or its utility (`atom63 token <words>`).'
  ),
})

export const rawZIndex = defineRule({
  description: 'Stack on the public layers, not on z-index numbers.',
  message:
    '`{{match}}` picks its own z-index, which ignores the shared stacking order. Stack on a public layer: `z-sticky`, `z-popover`, `z-modal`, `z-chrome` and the rest, or `var(--a63-layer-sticky)` in CSS (`atom63 token layer`). A z-index of 10 or less inside a component passes.',
  find: fromCraft('raw-z-index'),
})

export const rawMotion = defineRule({
  description: 'Time transitions with the public motion tokens, not literal durations and curves.',
  message:
    '`{{match}}` times motion with a literal, which ignores reduced motion and drifts from the components. Use `duration-fast`, `duration-normal` or `duration-slow` with `ease-standard` or `ease-emphasized`, or `var(--a63-motion-duration-normal)` and `var(--a63-motion-ease-standard)`.',
  find: fromCraft('raw-motion'),
})

export const rawShadow = defineRule({
  description: 'Draw drop shadows with the public elevations.',
  message:
    '`{{match}}` draws its own drop shadow, which ignores the theme and mode. Use an elevation: `shadow-elevation-1` up to `shadow-elevation-4` (a floating menu or dialog is 3), or `material-overlay` for the whole floating material. A hairline with no blur passes.',
  find: fromCraft('raw-shadow'),
})

export const gridColumns = defineRule({
  description: 'Give a grid its column tracks, so its content cannot widen it.',
  message:
    '`{{match}}` has no base column template, so its one implicit column sizes to its content and a wide image or long word widens the page (WebKit on iPhone does this even with `max-width: 100%`). Add `grid-cols-1` (`minmax(0, 1fr)`) or another `grid-cols-*` at the base.',
  find: fromCraft('grid-columns'),
})

export const nativeScroll = defineRule({
  description: "Scroll with ScrollArea, not with the browser's own scrollbar.",
  message:
    "`{{match}}` scrolls with the browser's own scrollbar, which takes room from the content on Windows and stays hidden on most Macs and in headless screenshots. Use `ScrollArea` (`atom63 component scroll-area`). Where it does not fit, add `scrollbar-reveal`, or `scrollbar-none` to a row that shows in another way that it scrolls, in the same class string.",
  find: fromCraft('native-scroll'),
})
