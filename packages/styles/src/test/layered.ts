// Gradients, transforms and shadows in the evaluated tables of packages/design (ADR 0010): how to read
// them through a property Chromium computes, and how to compare what it computes with the
// table. Shared by the derivation and recipe-cell drift checks, which pass their own colour
// comparison.

const GRADIENT = /^(repeating-)?(linear|radial)-gradient\(/
const TRANSFORM = /^(translateX|translateY|scale)\(/
const COLOR = /^(rgba?|oklch|oklab|color)\(|^transparent$/
// The table writes a shadow layer as `[inset] x y blur spread colour`, lengths in px.
const SHADOW = /^(inset )?-?[\d.]+px -?[\d.]+px /

/** Whether a table value is a gradient (or a stack of them), a transform or a shadow. */
export const isLayered = (text: string) =>
  GRADIENT.test(text) || TRANSFORM.test(text) || SHADOW.test(text)

/**
 * What Chromium computes for `value` (CSS text, `var(--name)`) through a property that takes a
 * gradient or a transform, or null when `expected` is neither.
 */
export function readLayered(probe: HTMLElement, value: string, expected: string): string | null {
  probe.removeAttribute('style')
  if (GRADIENT.test(expected)) {
    probe.style.backgroundImage = value
    return getComputedStyle(probe).backgroundImage
  }
  if (TRANSFORM.test(expected)) {
    probe.style.transform = value
    return getComputedStyle(probe).transform
  }
  if (SHADOW.test(expected)) {
    probe.style.boxShadow = value
    return getComputedStyle(probe).boxShadow
  }
  return null
}

/** `text` split at the top-level occurrences of `separator` (outside parentheses). */
function split(text: string, separator: ',' | ' '): string[] {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const c of text) {
    if (c === '(') depth++
    if (c === ')') depth--
    if (depth === 0 && (separator === ' ' ? /\s/.test(c) : c === separator)) {
      if (current.trim()) parts.push(current.trim())
      current = ''
    } else current += c
  }
  if (current.trim()) parts.push(current.trim())
  return parts
}

const call = (text: string) => /^([\w-]+)\((.*)\)$/s.exec(text.trim())

/** A 2D transform as the six numbers of `matrix()`; `none` is the identity. */
function matrixOf(text: string): number[] {
  if (text === 'none') return [1, 0, 0, 1, 0, 0]
  let m = [1, 0, 0, 1, 0, 0]
  for (const operation of split(text, ' ')) {
    const parts = call(operation)
    if (!parts) throw new Error(`not a transform: ${text}`)
    const args = parts[2].split(',').map(arg => Number.parseFloat(arg))
    const [a, b, c, d, e, f] = m
    const times = ([a2, b2, c2, d2, e2, f2]: number[]) => [
      a * a2 + c * b2,
      b * a2 + d * b2,
      a * c2 + c * d2,
      b * c2 + d * d2,
      a * e2 + c * f2 + e,
      b * e2 + d * f2 + f,
    ]
    if (parts[1] === 'matrix') m = times(args)
    else if (parts[1] === 'translateX') m = times([1, 0, 0, 1, args[0], 0])
    else if (parts[1] === 'translateY') m = times([1, 0, 0, 1, 0, args[0]])
    else if (parts[1] === 'scale') m = times([args[0], 0, 0, args[1] ?? args[0], 0, 0])
    else throw new Error(`transform function ${parts[1]}`)
  }
  return m
}

/** Why two terms that are not colours differ, or null: numbers within a small tolerance. */
function termDrift(expected: string, actual: string): string | null {
  const [e, a] = [/^-?[\d.]+/.exec(expected), /^-?[\d.]+/.exec(actual)]
  if (!e || !a) return expected === actual ? null : `${expected} ≠ ${actual}`
  if (expected.slice(e[0].length) !== actual.slice(a[0].length)) return `${expected} ≠ ${actual}`
  const [x, y] = [Number(e[0]), Number(a[0])]
  return Math.abs(x - y) <= 0.02 + Math.abs(x) * 1e-4 ? null : `${expected} ≠ ${actual}`
}

/** A gradient's default direction, which Chromium leaves out of a computed value. */
const DEFAULT_DIRECTION = new Set(['to bottom', '180deg'])

/**
 * Why a shadow layer Chromium computed (`actual`: colour first, then the lengths, then `inset`) is
 * not the table's, or null. A text shadow has no spread; a missing length is 0px.
 */
function shadowLayerDrift(
  expected: string,
  actual: string,
  colorDrift: (expected: string, actual: string) => string | null
): string | null {
  const parts = (layer: string) => {
    const terms = split(layer, ' ')
    const lengths = terms.filter(t => /^-?[\d.]+(px)?$/.test(t))
    while (lengths.length < 4) lengths.push('0px')
    return {
      inset: terms.includes('inset'),
      color: terms.find(t => COLOR.test(t)) ?? '',
      lengths: lengths.map(t => (t.endsWith('px') ? t : `${t}px`)),
    }
  }
  const [e, a] = [parts(expected), parts(actual)]
  if (e.inset !== a.inset) return `inset ${e.inset} ≠ ${a.inset}`
  for (const [i, length] of e.lengths.entries()) {
    const why = termDrift(length, a.lengths[i])
    if (why) return why
  }
  return colorDrift(e.color, a.color)
}

/**
 * Why Chromium's computed gradient, transform or shadow (`actual`) is not the table's
 * (`expected`), or null when they agree. Colours are compared with `colorDrift`; Chromium writes
 * a stop's or a shadow's colour first and a transform as a matrix. Layers (stacked gradients,
 * shadow layers) are compared one by one.
 */
export function layeredDrift(
  expected: string,
  actual: string,
  colorDrift: (expected: string, actual: string) => string | null
): string | null {
  const [le, la] = [split(expected, ','), split(actual, ',')]
  if (SHADOW.test(expected) || (GRADIENT.test(expected) && le.length > 1)) {
    if (le.length !== la.length) return `${le.length} layers ≠ ${la.length}`
    for (const [i, layer] of le.entries()) {
      const why = SHADOW.test(expected)
        ? shadowLayerDrift(layer, la[i], colorDrift)
        : layeredDrift(layer, la[i], colorDrift)
      if (why) return `layer ${i}: ${why}`
    }
    return null
  }
  if (TRANSFORM.test(expected)) {
    if (actual === 'none' && expected === 'none') return null
    const [e, a] = [matrixOf(expected), matrixOf(actual)]
    return e.every((v, i) => Math.abs(v - a[i]) <= 1e-3) ? null : `matrix(${e}) ≠ matrix(${a})`
  }
  const [fe, fa] = [call(expected), call(actual)]
  if (!fe || !fa) return `${expected} ≠ ${actual}`
  if (fe[1] !== fa[1]) return `${fe[1]} ≠ ${fa[1]}`
  let [ie, ia] = [split(fe[2], ','), split(fa[2], ',')]
  const isStop = (item: string) => split(item, ' ').some(term => COLOR.test(term))
  if (fe[1].endsWith('linear-gradient')) {
    if (!isStop(ie[0]) && DEFAULT_DIRECTION.has(ie[0])) ie = ie.slice(1)
    if (!isStop(ia[0]) && DEFAULT_DIRECTION.has(ia[0])) ia = ia.slice(1)
  }
  if (ie.length !== ia.length) return `${ie.length} items ≠ ${ia.length}`
  for (const [i, item] of ie.entries()) {
    // A stop's colour, then its other terms in order, on both sides.
    const order = (terms: string[]) => [
      ...terms.filter(t => COLOR.test(t)),
      ...terms.filter(t => !COLOR.test(t)),
    ]
    const [te, ta] = [order(split(item, ' ')), order(split(ia[i], ' '))]
    if (te.length !== ta.length) return `item ${i}: ${item} ≠ ${ia[i]}`
    for (const [j, term] of te.entries()) {
      const why = COLOR.test(term) ? colorDrift(term, ta[j]) : termDrift(term, ta[j])
      if (why) return `item ${i}: ${why}`
    }
  }
  return null
}
