/**
 * The colour engine every evaluator of the design source shares (ADR 0010, Phase 2): colours
 * are held as oklab coordinates plus alpha, converted with Björn Ottosson's matrices as CSS
 * Color 4 does, and mixed as CSS Color 5's color-mix() mixes them (premultiplied alpha, missing
 * hues, percentages under 100%). The expression evaluator (./evaluate.mjs) and the Figma
 * plugin's CSS evaluator both read colours through it, so they cannot disagree.
 *
 * It also runs inside Figma's plugin sandbox: no newer runtime methods (`replaceAll`, `at`,
 * `Object.hasOwn`).
 */

/** Thrown when a value uses something an evaluator does not compute (vw, gradients…). */
export class Unevaluable extends Error {
  /** @param {string} message @param {boolean} [viewport] true when only a viewport or font size is missing */
  constructor(message, viewport = false) {
    super(message)
    this.viewport = viewport
  }
}

const toLinear = c =>
  Math.abs(c) <= 0.04045 ? c / 12.92 : Math.sign(c) * ((Math.abs(c) + 0.055) / 1.055) ** 2.4
const toGamma = c =>
  Math.abs(c) <= 0.0031308 ? c * 12.92 : Math.sign(c) * (1.055 * Math.abs(c) ** (1 / 2.4) - 0.055)

/** sRGB (0–1, gamma encoded) → { L, a, b }. */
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

/** A colour: `{ kind: 'color', L, a, b, alpha }`; `hue` keeps an explicit oklch hue (null = powerless). */
export function fromOklab(L, a, b, alpha = 1) {
  return { kind: 'color', L, a, b, alpha }
}

export function fromOklch(L, C, H, alpha = 1) {
  const h = H === null ? 0 : (H * Math.PI) / 180
  const color = fromOklab(L, C * Math.cos(h), C * Math.sin(h), alpha)
  color.hue = H === null ? null : H
  return color
}

export function fromSrgb(r, g, b, alpha = 1) {
  const { L, a, b: bb } = srgbToOklab(r, g, b)
  return fromOklab(L, a, bb, alpha)
}

/** oklch of a colour; hue is null when the colour is achromatic (CSS: powerless, then missing). */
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

/** The colour in sRGB 0–1, clipped to the gamut. */
export function toRgba(color) {
  const clip = v => Math.min(1, Math.max(0, v))
  const [r, g, b] = oklabToSrgb(color.L, color.a, color.b)
  return { r: clip(r), g: clip(g), b: clip(b), a: clip(color.alpha) }
}

/** True when the colour lies inside sRGB, to within half an 8-bit step. */
export function inSrgb(color) {
  const tolerance = 0.5 / 255
  return oklabToSrgb(color.L, color.a, color.b).every(v => v >= -tolerance && v <= 1 + tolerance)
}

/** The colour in Display P3 0–1 (gamma encoded like sRGB), clipped to the gamut. */
export function toDisplayP3(color) {
  const clip = v => Math.min(1, Math.max(0, v))
  const [r, g, b] = oklabToSrgb(color.L, color.a, color.b).map(toLinear)
  // Linear sRGB to linear Display P3 (both D65), as CSS Color 4 converts through XYZ.
  return {
    r: clip(toGamma(0.8224621209 * r + 0.1775378791 * g)),
    g: clip(toGamma(0.0331941989 * r + 0.9668058011 * g)),
    b: clip(toGamma(0.0170826307 * r + 0.0723974407 * g + 0.9105199286 * b)),
    a: clip(color.alpha),
  }
}

const NAMED = { black: [0, 0, 0, 1], white: [1, 1, 1, 1], transparent: [0, 0, 0, 0] }

/** `black`, `white` or `transparent`; null for any other keyword. */
export function namedColor(keyword) {
  const named = NAMED[keyword.toLowerCase()]
  return named ? fromSrgb(named[0], named[1], named[2], named[3]) : null
}

export function parseHex(hex) {
  let h = hex.slice(1)
  if (h.length === 3 || h.length === 4)
    h = h
      .split('')
      .map(c => c + c)
      .join('')
  if (h.length !== 6 && h.length !== 8) throw new Unevaluable(`bad hex ${hex}`)
  const n = i => parseInt(h.slice(i, i + 2), 16) / 255
  return fromSrgb(n(0), n(2), n(4), h.length === 8 ? n(6) : 1)
}

/** The chroma up to which Chromium's color-mix() treats a converted colour's hue as powerless. */
const MIX_ACHROMATIC = 0.02

/**
 * color-mix(in <space> [<hue> hue], c1 [p1], c2 [p2]): p1 and p2 are percentages or null.
 * Spaces: oklab, oklch (shorter hue only) and srgb.
 */
export function mixColors(space, c1, p1, c2, p2, hueMethod = 'shorter') {
  if (p1 === null && p2 === null) p1 = p2 = 50
  else if (p1 === null) p1 = 100 - p2
  else if (p2 === null) p2 = 100 - p1
  const sum = p1 + p2
  if (sum <= 0) throw new Unevaluable('color-mix percentages sum to 0')
  const alphaScale = sum < 100 ? sum / 100 : 1
  const [w1, w2] = [p1 / sum, p2 / sum]
  const alpha = c1.alpha * w1 + c2.alpha * w2
  const premix = (x1, x2) => (alpha === 0 ? 0 : (x1 * c1.alpha * w1 + x2 * c2.alpha * w2) / alpha)
  let mixed
  if (space === 'oklab') {
    mixed = fromOklab(premix(c1.L, c2.L), premix(c1.a, c2.a), premix(c1.b, c2.b), alpha)
  } else if (space === 'oklch') {
    const [l1, l2] = [toOklch(c1), toOklch(c2)]
    // A missing (powerless) hue takes the other colour's. Chromium counts the hue of a colour it
    // converts into oklch (one not written in oklch) as powerless up to a chroma of 0.02, so a
    // near-grey from an oklab or sRGB mix takes the other colour's hue too.
    const powerless = (color, l) =>
      l.H === null || (color.hue === undefined && l.C <= MIX_ACHROMATIC)
    let [h1, h2] = [powerless(c1, l1) ? null : l1.H, powerless(c2, l2) ? null : l2.H]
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
    // Chroma of an achromatic colour with a missing hue still mixes as a number.
    mixed = fromOklch(premix(l1.L, l2.L), premix(l1.C, l2.C), H, alpha)
  } else if (space === 'srgb') {
    const [s1, s2] = [oklabToSrgb(c1.L, c1.a, c1.b), oklabToSrgb(c2.L, c2.a, c2.b)]
    mixed = fromSrgb(premix(s1[0], s2[0]), premix(s1[1], s2[1]), premix(s1[2], s2[2]), alpha)
  } else throw new Unevaluable(`color-mix space ${space}`)
  mixed.alpha *= alphaScale
  return mixed
}

/** The channel values a relative colour in `space` reads from its origin. */
export function channelsOf(space, origin) {
  if (space === 'oklch') {
    const lch = toOklch(origin)
    return { l: lch.L, c: lch.C, h: lch.H === null ? 0 : lch.H, alpha: origin.alpha }
  }
  if (space === 'oklab') return { l: origin.L, a: origin.a, b: origin.b, alpha: origin.alpha }
  throw new Unevaluable(`relative colour space ${space}`)
}

/** A colour from three channels in `space` (oklch or oklab) and alpha. */
export function fromChannels(space, x, y, z, alpha) {
  if (space === 'oklch') return fromOklch(x, y, z, alpha)
  if (space === 'oklab') return fromOklab(x, y, z, alpha)
  throw new Unevaluable(`colour space ${space}`)
}
