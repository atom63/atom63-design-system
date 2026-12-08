/**
 * A small CSS evaluator for custom properties on the root element: which declarations apply
 * (selector, media, cascade layer, specificity, order), `var()` substitution, and the values
 * the token sources use (calc and its math functions, colors, color-mix, relative colors,
 * durations, cubic-bezier, font stacks). The adapter runs it over rules built from the DTCG
 * sources; the tests run it over the generated CSS, so the two are compared like with like.
 *
 * It runs inside Figma's plugin sandbox too: no newer runtime methods (`replaceAll`, `at`,
 * `Object.hasOwn`) and no regex features esbuild can't lower to es2017.
 */

/** Thrown when a value uses something this evaluator does not compute (vw, gradients…). */
export class Unevaluable extends Error {
  /** @param {string} message @param {boolean} [viewport] true when only a viewport or font size is missing */
  constructor(message, viewport = false) {
    super(message)
    this.viewport = viewport
  }
}

// ---------------------------------------------------------------- colors (oklab inside)

const toLinear = c =>
  Math.abs(c) <= 0.04045 ? c / 12.92 : Math.sign(c) * ((Math.abs(c) + 0.055) / 1.055) ** 2.4
const toGamma = c =>
  Math.abs(c) <= 0.0031308 ? c * 12.92 : Math.sign(c) * (1.055 * Math.abs(c) ** (1 / 2.4) - 0.055)

/** sRGB (0–1, gamma encoded) → { L, a, b } (Björn Ottosson's matrices, as CSS Color 4). */
export function srgbToOklab(r, g, b) {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)]
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  }
}

export function oklabToSrgb(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}

/** A color: oklab coordinates plus alpha; `hue` keeps an explicit oklch hue (null = powerless). */
function fromOklab(L, a, b, alpha = 1) {
  return { kind: 'color', L, a, b, alpha }
}
function fromOklch(L, C, H, alpha = 1) {
  const h = H === null ? 0 : (H * Math.PI) / 180
  const color = fromOklab(L, C * Math.cos(h), C * Math.sin(h), alpha)
  color.hue = H === null ? null : H
  return color
}
function fromSrgb(r, g, b, alpha = 1) {
  const { L, a, b: bb } = srgbToOklab(r, g, b)
  return fromOklab(L, a, bb, alpha)
}
/** oklch of a color; hue is null when the color is achromatic (CSS: powerless, then missing). */
export function toOklch(color) {
  const C = Math.hypot(color.a, color.b)
  let H = color.hue !== undefined ? color.hue : null
  if (H === null && C > 1e-4) {
    H = (Math.atan2(color.b, color.a) * 180) / Math.PI
    if (H < 0) H += 360
  }
  if (C <= 1e-4 && color.hue === undefined) H = null
  return { L: color.L, C, H }
}

/** The color as Figma stores it: sRGB 0–1, clipped to the gamut. */
export function toRgba(color) {
  const clip = v => Math.min(1, Math.max(0, v))
  const [r, g, b] = oklabToSrgb(color.L, color.a, color.b)
  return { r: clip(r), g: clip(g), b: clip(b), a: clip(color.alpha) }
}

const NAMED = { black: [0, 0, 0, 1], white: [1, 1, 1, 1], transparent: [0, 0, 0, 0] }

function parseHex(hex) {
  let h = hex.slice(1)
  if (h.length === 3 || h.length === 4)
    h = h
      .split('')
      .map(c => c + c)
      .join('')
  if (h.length !== 6 && h.length !== 8) throw new Unevaluable(`bad hex #${hex}`)
  const n = i => parseInt(h.slice(i, i + 2), 16) / 255
  return fromSrgb(n(0), n(2), n(4), h.length === 8 ? n(6) : 1)
}

// ---------------------------------------------------------------- tokenizer and parser

const isDigit = c => c >= '0' && c <= '9'
const isNameStart = c => /[A-Za-z_\-]/.test(c) || c.charCodeAt(0) > 127

function tokenize(text) {
  const tokens = []
  let i = 0
  while (i < text.length) {
    const c = text[i]
    if (/\s/.test(c)) {
      i++
      continue
    }
    if ('(),/*+'.includes(c)) {
      tokens.push({ t: c })
      i++
      continue
    }
    if (c === '"' || c === "'") {
      let j = i + 1
      let s = ''
      while (j < text.length && text[j] !== c) {
        if (text[j] === '\\') j++
        s += text[j]
        j++
      }
      tokens.push({ t: 'str', v: s })
      i = j + 1
      continue
    }
    if (c === '#') {
      const m = /^#[0-9a-fA-F]+/.exec(text.slice(i))
      tokens.push({ t: 'hash', v: m[0] })
      i += m[0].length
      continue
    }
    const next = text[i + 1] ?? ''
    if (
      isDigit(c) ||
      (c === '.' && isDigit(next)) ||
      (c === '-' && (isDigit(next) || next === '.'))
    ) {
      const m = /^-?(\d+\.?\d*|\.\d+)(e-?\d+)?/.exec(text.slice(i))
      i += m[0].length
      const u = /^(%|[a-zA-Z]+)/.exec(text.slice(i))
      const unit = u ? u[0].toLowerCase() : ''
      if (u) i += u[0].length
      tokens.push({ t: 'num', v: Number(m[0]), unit })
      continue
    }
    if (c === '-' && !isNameStart(next)) {
      tokens.push({ t: '-' })
      i++
      continue
    }
    if (isNameStart(c)) {
      const m = /^-*[A-Za-z_\-0-9\u0080-￿]+/.exec(text.slice(i))
      i += m[0].length
      if (text[i] === '(') {
        tokens.push({ t: 'fn', v: m[0].toLowerCase() })
        i++
      } else tokens.push({ t: 'ident', v: m[0] })
      continue
    }
    throw new Unevaluable(`unexpected "${c}" in ${text}`)
  }
  return tokens
}

/** Tokens → nodes: functions and parentheses hold their arguments, split at top-level commas. */
function parse(text) {
  const tokens = tokenize(text)
  let i = 0
  const list = close => {
    const groups = [[]]
    while (i < tokens.length) {
      const tok = tokens[i++]
      if (tok.t === ')') {
        if (!close) throw new Unevaluable(`unbalanced ) in ${text}`)
        return groups
      }
      if (tok.t === ',') groups.push([])
      else if (tok.t === 'fn')
        groups[groups.length - 1].push({ t: 'fn', v: tok.v, args: list(true) })
      else if (tok.t === '(') groups[groups.length - 1].push({ t: 'paren', args: list(true) })
      else groups[groups.length - 1].push(tok)
    }
    if (close) throw new Unevaluable(`unbalanced ( in ${text}`)
    return groups
  }
  return list(false)
}

// ---------------------------------------------------------------- math

const PX_PER = { px: 1, rem: 16 }

function combineUnits(x, y, op) {
  if (op === '*' || op === '/') {
    if (x.unit && y.unit && op === '*') throw new Unevaluable('unit × unit')
    if (op === '/' && y.unit) {
      if (x.unit !== y.unit) throw new Unevaluable('unit / other unit')
      return ''
    }
    return x.unit || y.unit
  }
  if (x.unit === y.unit) return x.unit
  if (!x.unit && x.v === 0) return y.unit
  if (!y.unit && y.v === 0) return x.unit
  throw new Unevaluable(`cannot add ${x.unit || 'number'} and ${y.unit || 'number'}`)
}

/** Normalizes lengths to px so rem and px add up. */
function norm(n) {
  if (n.unit in PX_PER && n.unit !== 'px') return { v: n.v * PX_PER[n.unit], unit: 'px' }
  if (
    ['vw', 'vh', 'dvh', 'svh', 'lvh', 'vmin', 'vmax', 'cqi', 'cqw', 'ch', 'ex', 'lh'].includes(
      n.unit
    )
  )
    throw new Unevaluable(`viewport or font-relative unit ${n.unit}`, true)
  return n
}

/** Evaluates a sum like `a - b * c` over nodes; `env` names the channel keywords of a relative color. */
function evalSum(nodes, env) {
  let i = 0
  const atom = () => {
    const node = nodes[i++]
    if (!node) throw new Unevaluable('missing operand')
    if (node.t === '-') {
      const x = atom()
      return { v: -x.v, unit: x.unit }
    }
    if (node.t === 'num') return norm({ v: node.v, unit: node.unit })
    if (node.t === 'ident') {
      if (env && node.v in env) return { v: env[node.v], unit: '' }
      if (node.v === 'infinity') return { v: Infinity, unit: '' }
      if (node.v === 'pi') return { v: Math.PI, unit: '' }
      throw new Unevaluable(`unknown keyword ${node.v}`)
    }
    if (node.t === 'paren') return evalSum(node.args[0], env)
    if (node.t === 'fn') return evalMathFn(node, env)
    throw new Unevaluable(`unexpected ${node.t} in math`)
  }
  const product = () => {
    let x = atom()
    while (i < nodes.length && (nodes[i].t === '*' || nodes[i].t === '/')) {
      const op = nodes[i++].t
      const y = atom()
      const unit = combineUnits(x, y, op)
      x = { v: op === '*' ? x.v * y.v : x.v / y.v, unit }
    }
    return x
  }
  let x = product()
  while (
    i < nodes.length &&
    (nodes[i].t === '+' || nodes[i].t === '-' || (nodes[i].t === 'num' && nodes[i].v < 0))
  ) {
    // `a -2` never appears in the sources; a negative number right after an operand is `a - 2`.
    let op = nodes[i].t
    if (op === 'num') {
      nodes = [
        ...nodes.slice(0, i),
        { t: '-' },
        { ...nodes[i], v: -nodes[i].v },
        ...nodes.slice(i + 1),
      ]
      op = '-'
    }
    i++
    const y = product()
    const unit = combineUnits(x, y, '+')
    x = { v: op === '+' ? x.v + y.v : x.v - y.v, unit }
  }
  if (i < nodes.length) throw new Unevaluable(`unexpected ${nodes[i].t} after an expression`)
  return x
}

function evalMathFn(node, env) {
  const args = node.v === 'round' ? [] : node.args.map(arg => evalSum(arg, env))
  const unitOf = list => list.reduce((u, a) => (a.unit ? a.unit : u), '')
  switch (node.v) {
    case 'calc':
      return args[0]
    case 'min':
      return { v: Math.min(...args.map(a => a.v)), unit: unitOf(args) }
    case 'max':
      return { v: Math.max(...args.map(a => a.v)), unit: unitOf(args) }
    case 'clamp':
      return { v: Math.max(args[0].v, Math.min(args[1].v, args[2].v)), unit: unitOf(args) }
    case 'round': {
      let strategy = 'nearest'
      let rest = node.args
      const first = rest[0]
      if (
        first.length === 1 &&
        first[0].t === 'ident' &&
        ['up', 'down', 'nearest', 'to-zero'].includes(first[0].v)
      ) {
        strategy = first[0].v
        rest = rest.slice(1)
      }
      const [a, b = { v: 1, unit: '' }] = rest.map(arg => evalSum(arg, env))
      const q = a.v / b.v
      const r = { up: Math.ceil, down: Math.floor, nearest: Math.round, 'to-zero': Math.trunc }[
        strategy
      ](q)
      return { v: r * b.v, unit: a.unit || b.unit }
    }
    default:
      throw new Unevaluable(`math function ${node.v}()`)
  }
}

/** A single number, length, percentage, duration or angle. */
export function evalNumber(nodes, env) {
  return evalSum(nodes, env)
}

// ---------------------------------------------------------------- color functions

const channel = (nodes, env, percentScale = 1) => {
  if (nodes.length === 1 && nodes[0].t === 'ident' && nodes[0].v === 'none') return null
  const n = evalSum(nodes, env)
  return n.unit === '%' ? (n.v / 100) * percentScale : n.v
}

/** Splits `a b c / d` (one comma group) into its space-separated components and the alpha. */
function components(group) {
  const slash = group.findIndex(node => node.t === '/')
  const main = slash < 0 ? group : group.slice(0, slash)
  const alpha = slash < 0 ? null : group.slice(slash + 1)
  // Components are single nodes (a number, a keyword or a function); math between them only
  // appears inside calc().
  return { parts: main.map(node => [node]), alpha }
}

function evalColorFn(node) {
  const name = node.v
  if (name === 'rgb' || name === 'rgba') {
    let parts
    let alpha = null
    if (node.args.length > 1) {
      parts = node.args.slice(0, 3)
      alpha = node.args[3] ?? null
    } else {
      const c = components(node.args[0])
      parts = c.parts
      alpha = c.alpha
    }
    const [r, g, b] = parts.map(p => channel(p, null, 255) / 255)
    return fromSrgb(r, g, b, alpha ? channel(alpha, null) : 1)
  }
  if (name === 'oklch' || name === 'oklab') {
    const group = node.args[0]
    if (group[0] && group[0].t === 'ident' && group[0].v === 'from') {
      const origin = evalColor([group[1]])
      const rest = components(group.slice(2))
      const lch = toOklch(origin)
      const env =
        name === 'oklch'
          ? { l: lch.L, c: lch.C, h: lch.H === null ? 0 : lch.H, alpha: origin.alpha }
          : { l: origin.L, a: origin.a, b: origin.b, alpha: origin.alpha }
      const [x, y, z] = rest.parts.map(p => channel(p, env))
      const alpha = rest.alpha ? channel(rest.alpha, env) : origin.alpha
      return name === 'oklch' ? fromOklch(x, y, z, alpha) : fromOklab(x, y, z, alpha)
    }
    const { parts, alpha } = components(group)
    const a = alpha ? channel(alpha, null) : 1
    if (name === 'oklch')
      return fromOklch(
        channel(parts[0], null),
        channel(parts[1], null, 0.4),
        channel(parts[2], null),
        a
      )
    return fromOklab(
      channel(parts[0], null),
      channel(parts[1], null, 0.4),
      channel(parts[2], null, 0.4),
      a
    )
  }
  if (name === 'color-mix') return colorMix(node.args)
  if (name === 'var') throw new Unevaluable('unresolved var()')
  throw new Unevaluable(`color function ${name}()`)
}

/** color-mix(in <space> [<hue> hue], <color> [p], <color> [p]) with premultiplied alpha (CSS Color 5). */
function colorMix(args) {
  const head = args[0].map(node => node.v)
  if (head[0] !== 'in') throw new Unevaluable('color-mix without "in"')
  const space = head[1]
  const hueMethod = head[2] || 'shorter'
  const items = args.slice(1).map(group => {
    const pct = group.length > 1 ? evalSum(group.slice(1), null) : null
    if (pct && pct.unit !== '%') throw new Unevaluable('color-mix percentage')
    return { color: evalColor([group[0]]), p: pct ? pct.v : null }
  })
  let [p1, p2] = [items[0].p, items[1].p]
  if (p1 === null && p2 === null) p1 = p2 = 50
  else if (p1 === null) p1 = 100 - p2
  else if (p2 === null) p2 = 100 - p1
  const sum = p1 + p2
  if (sum <= 0) throw new Unevaluable('color-mix percentages sum to 0')
  const alphaScale = sum < 100 ? sum / 100 : 1
  const [w1, w2] = [p1 / sum, p2 / sum]
  const [c1, c2] = [items[0].color, items[1].color]
  const alpha = c1.alpha * w1 + c2.alpha * w2
  const premix = (x1, x2) => (alpha === 0 ? 0 : (x1 * c1.alpha * w1 + x2 * c2.alpha * w2) / alpha)
  let mixed
  if (space === 'oklab') {
    mixed = fromOklab(premix(c1.L, c2.L), premix(c1.a, c2.a), premix(c1.b, c2.b), alpha)
  } else if (space === 'oklch') {
    const [l1, l2] = [toOklch(c1), toOklch(c2)]
    // A missing (powerless) hue takes the other color's.
    let [h1, h2] = [l1.H, l2.H]
    if (h1 === null) h1 = h2
    if (h2 === null) h2 = h1
    let H = null
    if (h1 !== null) {
      if (hueMethod !== 'shorter') throw new Unevaluable(`hue method ${hueMethod}`)
      const d = h2 - h1
      if (d > 180) h1 += 360
      else if (d < -180) h2 += 360
      H = (h1 * w1 + h2 * w2) % 360
      if (H < 0) H += 360
    }
    // Chroma of an achromatic color with a missing hue still mixes as a number.
    mixed = fromOklch(premix(l1.L, l2.L), premix(l1.C, l2.C), H, alpha)
  } else if (space === 'srgb') {
    const [s1, s2] = [oklabToSrgb(c1.L, c1.a, c1.b), oklabToSrgb(c2.L, c2.a, c2.b)]
    mixed = fromSrgb(premix(s1[0], s2[0]), premix(s1[1], s2[1]), premix(s1[2], s2[2]), alpha)
  } else throw new Unevaluable(`color-mix space ${space}`)
  mixed.alpha *= alphaScale
  return mixed
}

function evalColor(nodes) {
  if (nodes.length !== 1) throw new Unevaluable('not a single color')
  const node = nodes[0]
  if (node.t === 'ident') {
    const named = NAMED[node.v.toLowerCase()]
    if (!named) throw new Unevaluable(`color keyword ${node.v}`)
    return fromSrgb(...named)
  }
  if (node.t === 'hash') return parseHex(node.v)
  if (node.t === 'fn') return evalColorFn(node)
  throw new Unevaluable(`not a color: ${node.t}`)
}

// ---------------------------------------------------------------- typed values

/** The first family of a CSS font stack, as Figma names it (`Geist Variable` → `Geist`). */
export function figmaFamily(stack) {
  const first = stack
    .split(',')[0]
    .trim()
    .replace(/^['"]|['"]$/g, '')
  return first.replace(/ Variable$/, '')
}

/**
 * Evaluates resolved CSS text (no `var()` left) as a Figma variable type:
 * COLOR → { kind: 'color', … }, FLOAT → { kind: 'number', v } in px or a plain number,
 * TIMING → seconds, EASING → [x1, y1, x2, y2], STRING → the first font family.
 */
export function evalAs(type, text) {
  const trimmed = text.trim()
  if (type === 'STRING') return { kind: 'string', v: figmaFamily(trimmed) }
  const groups = parse(trimmed)
  if (groups.length !== 1) throw new Unevaluable(`a list where one value was expected: ${trimmed}`)
  const nodes = groups[0]
  if (type === 'COLOR') return evalColor(nodes)
  if (type === 'EASING') {
    const fn = nodes[0]
    if (nodes.length !== 1 || fn.t !== 'fn' || fn.v !== 'cubic-bezier')
      throw new Unevaluable('not a cubic-bezier')
    return { kind: 'easing', v: fn.args.map(arg => evalSum(arg, null).v) }
  }
  const n = evalSum(nodes, null)
  if (type === 'TIMING') {
    if (n.unit === 'ms') return { kind: 'number', v: n.v / 1000 }
    if (n.unit === 's') return { kind: 'number', v: n.v }
    if (n.unit === '' && n.v === 0) return { kind: 'number', v: 0 }
    throw new Unevaluable(`duration in ${n.unit || 'no unit'}`)
  }
  if (n.unit === '%' || n.unit === 'em' || n.unit === 'deg')
    throw new Unevaluable(`a ${n.unit} value`)
  return { kind: 'number', v: n.v }
}

// ---------------------------------------------------------------- var() substitution

/** Index of the parenthesis closing the one opened just before `start`. */
function closingParen(text, start) {
  let depth = 1
  for (let i = start; i < text.length; i++) {
    if (text[i] === '(') depth++
    else if (text[i] === ')' && --depth === 0) return i
  }
  throw new Unevaluable(`unbalanced var() in ${text}`)
}

/**
 * Replaces every `var(--x, fallback)` in `text` with the value `lookup('x')` returns (itself
 * substituted), or with the fallback when the property is undefined or `initial`.
 */
export function substitute(text, lookup, seen = new Set()) {
  let out = ''
  let i = 0
  for (;;) {
    const at = text.indexOf('var(', i)
    if (at < 0) return out + text.slice(i)
    out += text.slice(i, at)
    const end = closingParen(text, at + 4)
    const inner = text.slice(at + 4, end)
    const comma = inner.indexOf(',')
    const name = (comma < 0 ? inner : inner.slice(0, comma)).trim().replace(/^--/, '')
    const fallback = comma < 0 ? null : inner.slice(comma + 1).trim()
    let value = seen.has(name) ? undefined : lookup(name)
    if (value !== undefined && value.trim() === 'initial') value = undefined
    if (value !== undefined) {
      const next = new Set(seen)
      next.add(name)
      out += substitute(value, lookup, next)
    } else if (fallback !== null) out += substitute(fallback, lookup, seen)
    else throw new Unevaluable(`--${name} is not defined`)
    i = end + 1
  }
}

// ---------------------------------------------------------------- selectors and cascade

/**
 * The state of the root element a context describes: its classes, attributes and the media
 * queries that hold. Rules are matched against this one element only.
 */
export function rootState({ classes = [], attrs = {}, media = [] } = {}) {
  return { classes: new Set(classes), attrs, media: new Set(media.map(normalizeMedia)) }
}

export const normalizeMedia = text =>
  text.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim()

/** Splits at top-level commas (outside brackets, parentheses and strings). */
export function splitTop(text, sep = ',') {
  const parts = []
  let depth = 0
  let quote = ''
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quote) {
      if (c === quote) quote = ''
    } else if (c === '"' || c === "'") quote = c
    else if (c === '(' || c === '[') depth++
    else if (c === ')' || c === ']') depth--
    else if (c === sep && depth === 0) {
      parts.push(text.slice(start, i))
      start = i + 1
    }
  }
  parts.push(text.slice(start))
  return parts.map(p => p.trim()).filter(Boolean)
}

/** Specificity of the selector list's best match on the root element, as a number; -1 = no match. */
export function matchSelectorList(list, state) {
  let best = -1
  for (const selector of splitTop(list)) best = Math.max(best, matchCompound(selector, state))
  return best
}

function matchCompound(selector, state) {
  let spec = 0
  let i = 0
  const s = selector.trim()
  while (i < s.length) {
    const c = s[i]
    if (/\s|>|\+|~/.test(c)) return -1 // a combinator: the subject is not the root element
    if (c === '*') {
      i++
      continue
    }
    if (c === '.') {
      const m = /^\.([\w-]+)/.exec(s.slice(i))
      if (!state.classes.has(m[1])) return -1
      spec += 1000
      i += m[0].length
      continue
    }
    if (c === '[') {
      const end = s.indexOf(']', i)
      const body = s.slice(i + 1, end)
      const m = /^([\w-]+)\s*(?:=\s*['"]?([^'"]*)['"]?)?$/.exec(body.trim())
      if (!m) return -1
      const has = Object.prototype.hasOwnProperty.call(state.attrs, m[1])
      if (!has || (m[2] !== undefined && state.attrs[m[1]] !== m[2])) return -1
      spec += 1000
      i = end + 1
      continue
    }
    if (c === ':') {
      const m = /^:([\w-]+)(\()?/.exec(s.slice(i))
      if (!m) return -1
      const name = m[1]
      if (m[2]) {
        const open = i + m[0].length
        const close = closingParen(s, open)
        const inner = s.slice(open, close)
        i = close + 1
        if (name === 'is' || name === 'where') {
          const r = matchSelectorList(inner, state)
          if (r < 0) return -1
          if (name === 'is') spec += r
          continue
        }
        if (name === 'not') {
          if (matchSelectorList(inner, state) >= 0) return -1
          spec += Math.max(...splitTop(inner).map(x => specificityOf(x)))
          continue
        }
        return -1
      }
      i += m[0].length
      if (name === 'root') {
        spec += 1000
        continue
      }
      return -1
    }
    const m = /^[a-zA-Z][\w-]*/.exec(s.slice(i))
    if (m) {
      if (m[0] !== 'html') return -1
      spec += 1
      i += m[0].length
      continue
    }
    return -1
  }
  return spec
}

/** Specificity of a selector whether or not it matches (for :not()). */
function specificityOf(selector) {
  const ids = (selector.match(/#/g) || []).length
  const classes = (selector.match(/\.|\[|:(?!:)/g) || []).length
  return ids * 1e6 + classes * 1000
}

/**
 * A rule: { selector, media: string[] (normalized conditions that must all hold), layer
 * (cascade layer name, '' = unlayered), decls: Map<name, value> }, plus `meta` per declaration
 * for rules built from DTCG. Rules are in source order.
 */
export function createCascade(rules, layerOrder) {
  const rank = layer => {
    if (!layer) return Infinity
    const index = layerOrder.indexOf(layer)
    return index < 0 ? -1 : index
  }
  /** The winning declaration of each property for a state: name → { value, rule, meta }. */
  return state => {
    const winners = new Map()
    rules.forEach((rule, order) => {
      if (rule.media.some(m => !state.media.has(m))) return
      const spec = matchSelectorList(rule.selector, state)
      if (spec < 0) return
      const key = [rank(rule.layer), spec, order]
      for (const [name, value] of rule.decls) {
        const current = winners.get(name)
        if (current && compareKey(current.key, key) > 0) continue
        winners.set(name, { value, key, rule, meta: rule.meta ? rule.meta.get(name) : undefined })
      }
    })
    return winners
  }
}

function compareKey(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1
  return 0
}

/** A resolver over one state's winners: the fully substituted text of a property. */
export function resolverFor(winners) {
  const lookup = name => {
    const w = winners.get(name)
    return w ? w.value : undefined
  }
  return {
    has: name => winners.has(name),
    text: name => {
      const value = lookup(name)
      if (value === undefined || value.trim() === 'initial')
        throw new Unevaluable(`--${name} is not defined`)
      return substitute(value, lookup, new Set([name]))
    },
    winner: name => winners.get(name),
  }
}

// ---------------------------------------------------------------- comparing values

/** True when two evaluated values are the same within Figma's tolerances. */
export function sameValue(x, y) {
  if (x.kind !== y.kind) return false
  if (x.kind === 'color') {
    const [p, q] = [toRgba(x), toRgba(y)]
    return ['r', 'g', 'b', 'a'].every(k => Math.abs(p[k] - q[k]) <= 0.5 / 255)
  }
  if (x.kind === 'number') return Math.abs(x.v - y.v) <= 1e-6
  if (x.kind === 'easing') return x.v.every((v, i) => Math.abs(v - y.v[i]) <= 1e-4)
  return x.v === y.v
}
