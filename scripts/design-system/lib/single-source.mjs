/**
 * The single-source gate (ADR 0010, decision 2 and the "No literals outside the source" mechanism):
 * a design value is written in packages/design and nowhere else. This module finds the places a
 * design value can still be written by hand outside it:
 *
 * - `token-definition`: a stylesheet that is not generated from packages/design gives an `--a63-*`
 *   custom property a value of its own. Pointing a token at another one (`--a63-x: var(--a63-y)`,
 *   the documented way a scope re-binds a public token) composes values the source defines and
 *   passes; anything else (a length, a colour, a keyword, a `calc()`, a `var()` with a fallback)
 *   is a value the source does not hold.
 * - `hand-written-stylesheet`: a component package's stylesheet that is not generated from a
 *   recipe (packages/design/components/<name>/recipe.json, through the component's web binding).
 *   Its rules decide which value each part takes in each state, which is the recipe's job.
 * - `effect-literal`: a filter function (`blur()`, `saturate()`, `drop-shadow()`, …) given a number
 *   of its own in a stylesheet that is not generated, instead of a token (`--a63-scrim-backdrop`,
 *   `--a63-glass-backdrop`, `--a63-on-media-shadow`, the `--blur-*` scale). `check:craft` holds
 *   lengths, colours and shadows but not filter arguments, so this rule closes that gap. A zero, and
 *   the whole amount of a grayscale, sepia or invert (1 or 100%), are not values.
 * - `motion-literal`: a spring, duration, delay or easing curve written as a number in a component
 *   package's TypeScript, instead of read from the generated `MOTION_*` constants of
 *   `@atom63/styles` (packages/design/tokens/motion). A zero duration (reduced motion, an instant
 *   swap) is not a value.
 *
 * Findings are counted per `rule | file | match` against a baseline that may only shrink (ADR 0010
 * decision 6; YZ chose the ratchet for the gate on 2026-12-16). A new file has no baseline, so a new
 * component must start from a recipe and read its motion from the source.
 */

/** Whether a file's opening comment says a generator wrote it and nobody may edit it. */
export function isGeneratedText(text) {
  const head = /^\s*(\/\*[\s\S]*?\*\/|(?:\/\/[^\n]*\n)+)/.exec(text)?.[1] ?? ''
  return /\bgenerated\s+(by|from)\b/i.test(head) && /\b(do not|never) edit\b/i.test(head)
}

/** CSS with its comments blanked out (newlines kept, so line numbers still hold). */
export const stripCssComments = css =>
  css.replace(/\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, ' '))

/** JS or TS with its comments blanked out (newlines kept). Strings are left alone. */
export function stripJsComments(source) {
  let out = ''
  let i = 0
  let quote = null
  while (i < source.length) {
    const c = source[i]
    const next = source[i + 1]
    if (quote) {
      out += c
      if (c === '\\') {
        out += next ?? ''
        i += 2
        continue
      }
      if (c === quote) quote = null
      i += 1
    } else if (c === '"' || c === "'" || c === '`') {
      quote = c
      out += c
      i += 1
    } else if (c === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') {
        out += ' '
        i += 1
      }
    } else if (c === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2)
      const stop = end === -1 ? source.length : end + 2
      out += source.slice(i, stop).replace(/[^\n]/g, ' ')
      i = stop
    } else {
      out += c
      i += 1
    }
  }
  return out
}

const lineAt = (text, index) => text.slice(0, index).split('\n').length

/** A value that only points at another custom property: `var(--name)`, with no fallback. */
const ALIAS = /^var\(\s*--[\w-]+\s*\)$/

/**
 * Every `--a63-*` custom property a stylesheet gives a value other than an alias.
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function tokenDefinitions(css) {
  const text = stripCssComments(css)
  const found = []
  for (const match of text.matchAll(/(?<![\w-])(--a63-[\w-]+)\s*:\s*([^;{}]*)/g)) {
    const value = match[2].replace(/\s*!important\s*$/, '').trim()
    if (ALIAS.test(value)) continue
    found.push({
      rule: 'token-definition',
      match: `${match[1]}: ${value.replace(/\s+/g, ' ')}`,
      line: lineAt(text, match.index),
    })
  }
  return found
}

const FILTER_FN =
  /(?<![\w-])(blur|brightness|contrast|drop-shadow|grayscale|hue-rotate|invert|opacity|saturate|sepia)\(/g
const NUMBER = /(?<![\w-])-?(?:\d*\.)?\d+(?:[a-z%]+)?/gi
const WHOLE_AMOUNT = new Set(['grayscale', 'invert', 'sepia'])

/** The text between a `(` at `open` and its matching `)`. */
function argumentsAt(text, open) {
  let depth = 0
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '(') depth += 1
    else if (text[i] === ')') {
      depth -= 1
      if (depth === 0) return text.slice(open + 1, i)
    }
  }
  return text.slice(open + 1)
}

/**
 * The numbers a filter argument writes itself: each `var(…)` or `env(…)` is cut down to its
 * fallback, so a token read passes and a number hidden in a fallback still counts.
 */
function ownNumbers(args) {
  let rest = args
  for (;;) {
    const at = /(?<![\w-])(var|env)\(/.exec(rest)
    if (!at) break
    const open = at.index + at[0].length - 1
    const inner = argumentsAt(rest, open)
    const comma = inner.indexOf(',')
    const fallback = comma === -1 ? '' : ` ${inner.slice(comma + 1)} `
    rest = rest.slice(0, at.index) + fallback + rest.slice(open + inner.length + 2)
  }
  return rest.match(NUMBER) ?? []
}

/**
 * Every filter function a stylesheet gives a number of its own (`blur(4px)`, `saturate(1.6)`,
 * `drop-shadow(0 1px 1px …)`), in a `filter` or `backdrop-filter` value or a custom property.
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function effectLiterals(css) {
  const text = stripCssComments(css)
  const found = []
  for (const match of text.matchAll(FILTER_FN)) {
    const fn = match[1]
    const args = argumentsAt(text, match.index + match[0].length - 1)
    const literal = ownNumbers(args).filter(number => {
      if (/^-?0*\.?0+[a-z%]*$/i.test(number)) return false
      if (WHOLE_AMOUNT.has(fn) && (number === '1' || number === '100%')) return false
      return true
    })
    if (literal.length === 0) continue
    found.push({
      rule: 'effect-literal',
      match: `${fn}(${args.replace(/\s+/g, ' ').trim()})`,
      line: lineAt(text, match.index),
    })
  }
  return found
}

/** Whether a stylesheet holds rules of its own, not only `@import`, `@layer` or `@source` lines. */
export function hasOwnRules(css) {
  const text = stripCssComments(css)
    .replace(/@(import|source|layer|reference|plugin)\b(?:'[^']*'|"[^"]*"|[^;{'"])*;/g, '')
    .trim()
  return text.length > 0
}

/** Motion parameters a JS animation library reads, written as number literals. */
const SPRING_KEY = /(?<![\w$])(stiffness|damping|mass|bounce|visualDuration)\s*:\s*(-?\d*\.?\d+)/g
const TIME_KEY = /(?<![\w$])(duration|delay)\s*:\s*(\d*\.?\d+)(?![\w.])/g
const EASE_ARRAY =
  /(?<![\w$])(ease)\s*:\s*\[\s*(-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+)\s*\]/g
const BEZIER =
  /cubic-bezier\(\s*(-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+)\s*\)/g
const NAMED_EASE_ARRAY =
  /\[\s*(-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*-?\d*\.?\d+)\s*\]\s*as\s+const/g

/**
 * Every motion literal in a TypeScript module: spring parameters, non-zero durations and delays,
 * and cubic Bézier curves (as an `ease` array, a `[…] as const` curve or a `cubic-bezier()` string).
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function motionLiterals(source) {
  const text = stripJsComments(source)
  const found = []
  const push = (match, label) =>
    found.push({ rule: 'motion-literal', match: label, line: lineAt(text, match.index) })
  for (const match of text.matchAll(SPRING_KEY)) push(match, `${match[1]}: ${match[2]}`)
  for (const match of text.matchAll(TIME_KEY)) {
    if (Number(match[2]) === 0) continue
    push(match, `${match[1]}: ${match[2]}`)
  }
  const curves = new Set()
  for (const pattern of [EASE_ARRAY, NAMED_EASE_ARRAY, BEZIER])
    for (const match of text.matchAll(pattern)) {
      const curve = match.at(-1).replace(/\s+/g, '')
      // A curve can be both an `ease: [...]` and `[...] as const`; count it once where it stands.
      const at = `${match.index + match[0].indexOf(match.at(-1))}`
      if (curves.has(at)) continue
      curves.add(at)
      push(match, `curve ${curve}`)
    }
  return found
}
