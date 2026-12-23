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
 * - `weight-literal`: a font weight written as a number in a recipe or a component stylesheet, instead
 *   of `--font-weight-*`. The person picks the app's typeface, and each face sets those four weights
 *   to what it reads at (the pixel face draws dots, and 500 in it is too thin to read), so text with a
 *   weight of its own stays thin while the text around it follows. A rule that also sets a typeface
 *   the person does not pick (`--font-family-mono`, `--font-family-serif`) may fix its weight.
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

/** A typeface no preference changes, so a weight written for it stays right. */
const FIXED_FAMILY = /--font-family-(mono|serif)\b/
const NUMERIC_WEIGHT = /(?<![\w-])font-weight\s*:\s*(\d+|bold)\b/g

/**
 * Font weights a stylesheet writes as a number, except beside a fixed typeface in the same rule.
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function weightLiterals(css) {
  const text = stripCssComments(css)
  const found = []
  for (const match of text.matchAll(NUMERIC_WEIGHT)) {
    const open = Math.max(text.lastIndexOf('{', match.index), text.lastIndexOf('}', match.index))
    const rest = text.slice(match.index).search(/[{}]/)
    const rule = text.slice(open + 1, rest === -1 ? undefined : match.index + rest)
    // A descriptor of the font file, not a style.
    if (/@font-face\s*$/.test(text.slice(0, Math.max(open, 0)))) continue
    if (
      /font-family\s*:[^;]*/.test(rule) &&
      FIXED_FAMILY.test(/font-family\s*:[^;]*/.exec(rule)[0])
    )
      continue
    found.push({
      rule: 'weight-literal',
      match: `font-weight: ${match[1]}`,
      line: lineAt(text, match.index),
    })
  }
  return found
}

/**
 * Font weights a recipe writes as a number, by the part that takes them.
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function recipeWeightLiterals(source) {
  const found = []
  const visit = (node, part) => {
    if (Array.isArray(node)) return node.forEach(item => visit(item, part))
    if (node === null || typeof node !== 'object') return
    const owner = typeof node.part === 'string' ? node.part : part
    const weight = node['font-weight']
    const literal = typeof weight === 'number' || weight?.keyword === 'bold'
    if (literal && !FIXED_FAMILY.test(JSON.stringify(node['font-family'] ?? '')))
      found.push({
        rule: 'weight-literal',
        match: `${owner} font-weight: ${weight.keyword ?? weight}`,
        line: 1,
      })
    for (const value of Object.values(node)) visit(value, owner)
  }
  visit(JSON.parse(source), 'recipe')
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

/**
 * The Tailwind utilities that draw a look: a colour, a step of the space, size, type, radius,
 * shadow, opacity, blur, layer or motion scale, or an arbitrary value. Layout keywords that hold
 * no design value (`w-full`, `inset-0`, `size-auto`, `flex-1`) and structural utilities
 * (`flex`, `grid`, `absolute`, `overflow-hidden`, `items-center`) are not looks.
 */
const LOOK_UTILITY =
  /^(?:-?)(?:p[xyse]?|p[tblr]|m[xyse]?|m[tblr]|gap(?:-[xy])?|space-[xy]|w|h|size|min-w|min-h|max-w|max-h|inset(?:-[xy])?|top|bottom|start|end|left|right|text|font|leading|tracking|bg|from|via|to|fill|stroke|border(?:-[xytrblse])?|divide(?:-[xy])?|rounded(?:-[tblrse]{1,2})?|shadow|ring(?:-offset)?|outline(?:-offset)?|opacity|blur|backdrop-blur|z|duration|ease|delay|translate-[xy]|scale(?:-[xy])?|rotate|basis)(?:-(.+))?$/
/** Values of those families that are layout, not a design value. */
const LAYOUT_VALUE =
  /^(?:0|px|full|auto|screen|svh|dvh|lvh|min|max|fit|none|inherit|current|transparent|\d+\/\d+|left|right|center|top|bottom|start|end|solid|dashed|dotted|double|hidden|collapse|separate|x|y|wrap|nowrap|clip|ellipsis|balance|pretty|justify|underline|overline|line-through|no-underline|italic|not-italic|uppercase|lowercase|capitalize|normal-case|ordinal|tabular-nums|proportional-nums|lining-nums|oldstyle-nums|mono|sans|serif|inset|linear|in|out|in-out)$/
/** Families whose bare form (`border`, `rounded`, `shadow`, `ring`) draws a look. */
const BARE_LOOK = new Set(['border', 'rounded', 'shadow', 'ring', 'outline', 'blur', 'ease'])

/** Whether one class token draws a look (variants such as `hover:` and `@md:` are read through). */
export function isLookUtility(token) {
  // The utility after its variants (`hover:`, `@md:`, `[&>svg]:`), a colon inside brackets kept.
  let depth = 0
  let cut = 0
  for (let i = 0; i < token.length; i++) {
    if (token[i] === '[') depth++
    else if (token[i] === ']') depth--
    else if (token[i] === ':' && depth === 0) cut = i + 1
  }
  const base = token.slice(cut).replace(/^!/, '').replace(/!$/, '')
  if (!base || base.startsWith('a63-') || base.startsWith('[--')) return false
  const match = LOOK_UTILITY.exec(base)
  if (!match) return false
  const value = match[1]
  if (value === undefined) return BARE_LOOK.has(base.replace(/^-/, ''))
  // Any step of the type scale's leading and tracking is a look, `leading-none` included.
  if (/^-?(?:leading|tracking)-/.test(base)) return true
  // `text-start`, `border-x` and friends: a side or a keyword, not a value.
  if (LAYOUT_VALUE.test(value)) return false
  // An arbitrary property or a variable read through the bracket syntax is still a look.
  return true
}

/** The string literals inside a balanced span that starts at `open` (a `(` or `{`). */
function spanAt(text, open) {
  const close = { '(': ')', '{': '}' }[text[open]]
  let depth = 0
  let quote = null
  for (let i = open; i < text.length; i++) {
    const ch = text[i]
    if (quote) {
      if (ch === '\\') i++
      else if (ch === quote) quote = null
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') quote = ch
    else if (ch === text[open]) depth++
    else if (ch === close && --depth === 0) return text.slice(open, i + 1)
  }
  return text.slice(open)
}

const STRING = /(['"`])((?:\\.|(?!\1)[^\\])*)\1/g
/**
 * Where a component writes classes: a className, a class helper call, a *Class constant or
 * object key (`titleClass: '…'`), or a class map (`mdxStyles = { … }`, `docMdxStyles`, `articleNarrowProse`), an object or string a
 * component spreads into its class names.
 */
const CLASS_SITE =
  /\bclassName=(?=["'{])|\b(?:cn|clsx|cx|twMerge|cva|tv)\(|\b\w*(?:Class|CLASS|Classes|CLASSES|ClassName|Styles|STYLES|Prose)\s*(?::[^=\n'"`]*)?=\s*(?=["'`{(\[])|\b\w*(?:Class|ClassName)\s*:\s*(?=["'`])/g

/**
 * Every look a component module writes as Tailwind utility classes rather than drawing from a
 * recipe in packages/design: the classes of a `className`, of a `cn()` / `cva()` call, of a
 * `*Class` constant and of a `*Styles` / `*Prose` class map.
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function utilityLooks(source) {
  const text = stripJsComments(source)
  const found = new Map()
  for (const site of text.matchAll(CLASS_SITE)) {
    let at = site.index + site[0].length
    while (/\s/.test(text[at] ?? '')) at++
    const ch = text[at]
    const span =
      ch === '(' || ch === '{'
        ? spanAt(text, at)
        : site[0].endsWith('(')
          ? spanAt(text, at - 1)
          : (text.slice(at).match(/^(['"`])(?:\\.|(?!\1)[^\\])*\1/)?.[0] ?? '')
    const start = text.indexOf(span, site.index)
    for (const literal of span.matchAll(STRING)) {
      const body = literal[2].replace(/\$\{[^}]*\}/g, m => ' '.repeat(m.length))
      for (const token of body.matchAll(/\S+/g)) {
        if (!isLookUtility(token[0])) continue
        const position = start + literal.index + 1 + token.index
        found.set(position, { rule: 'utility-look', match: token[0], line: lineAt(text, position) })
      }
    }
  }
  // A site nested in another (a className holding cn()) is scanned twice: each place counts once.
  return [...found.values()]
}

/** The style properties that carry a design value (in camelCase, as React writes them). */
const DESIGN_STYLE =
  /^(?:padding|margin|gap|rowGap|columnGap|fontSize|fontWeight|fontFamily|lineHeight|letterSpacing|color|background|backgroundColor|backgroundImage|border|borderColor|borderWidth|borderRadius|boxShadow|outline|outlineColor|opacity|filter|backdropFilter|zIndex|transition|transitionDuration|transitionTimingFunction|animation|animationDuration)(?:Top|Bottom|Left|Right|Inline|Block|InlineStart|InlineEnd|BlockStart|BlockEnd|TopLeftRadius|TopRightRadius|BottomLeftRadius|BottomRightRadius|StartStartRadius|StartEndRadius|EndStartRadius|EndEndRadius)?$/
/** Literal values that hold no design value. */
const NEUTRAL_LITERAL = /^(?:0|0px|auto|none|inherit|initial|unset|100%|currentColor)$/

/**
 * Every design value a component module writes inline: a `style={{ … }}` property such as
 * `padding`, `color` or `borderRadius` given a literal number or string rather than a value read
 * at run time (a variable, a measured size, a token through `var()`).
 * @returns {{ rule: string, match: string, line: number }[]}
 */
export function inlineLooks(source) {
  const text = stripJsComments(source)
  const found = []
  for (const site of text.matchAll(/\bstyle=\{\{/g)) {
    const open = site.index + site[0].length - 1
    const span = spanAt(text, open)
    for (const entry of span.matchAll(
      /(?:^|[{,\s])(['"]?)([A-Za-z]+)\1\s*:\s*(-?\d*\.?\d+(?![\w.(])|(['"`])((?:\\.|(?!\4)[^\\])*)\4)/g
    )) {
      const [, , key, raw, quote, inner] = entry
      if (!DESIGN_STYLE.test(key)) continue
      const value = quote ? inner : raw
      if (quote === '`' && value.includes('${')) continue
      if (value.includes('var(') || NEUTRAL_LITERAL.test(value.trim())) continue
      found.push({
        rule: 'inline-look',
        match: `${key}: ${value}`,
        line: lineAt(text, open + entry.index),
      })
    }
  }
  return found
}
