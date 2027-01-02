/**
 * Plate palette: from the pixels of a plate (the main picture of an art
 * landing page) to the three colour roles a plate scope sets — page tone, deep
 * ink and one accent — with WCAG contrast checks and the scoped stylesheet.
 * Pure functions; plate-palette.mjs reads the pixels and writes the file.
 *
 * The stylesheet sets `--color-auto-50…950` for `[data-a63-brand='auto']`, so
 * the brand ramp and every role derived from it recompute on the scope (the
 * rescope path of semantics), and overrides the page surface and the primary,
 * secondary and tertiary text with the `--a63-if-light` / `--a63-if-dark` switch, so a
 * nested `[data-a63-mode='dark']` section (the dark band) swaps them.
 */

/** sRGB 0–255 → linear 0–1 */
const toLinear = value => {
  const s = value / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
const fromLinear = value =>
  Math.round(
    Math.min(
      1,
      Math.max(0, value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055)
    ) * 255
  )

/** [r, g, b] 0–255 → { l, a, b } OKLab */
export function rgbToOklab([r, g, b]) {
  const [lr, lg, lb] = [r, g, b].map(toLinear)
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  }
}

/** OKLab → linear sRGB (may be out of gamut) */
function oklabToLinear({ l, a, b }) {
  const lc = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const mc = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const sc = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc,
  ]
}

const inGamut = rgb => rgb.every(v => v >= -1e-4 && v <= 1 + 1e-4)

/** OKLCH → [r, g, b] 0–255, reducing chroma until it fits sRGB. */
export function oklchToRgb(l, c, h) {
  const at = chroma => {
    const rad = (h * Math.PI) / 180
    return oklabToLinear({ l, a: chroma * Math.cos(rad), b: chroma * Math.sin(rad) })
  }
  let low = 0
  let high = c
  if (!inGamut(at(c))) {
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2
      if (inGamut(at(mid))) low = mid
      else high = mid
    }
    return at(low).map(fromLinear)
  }
  return at(c).map(fromLinear)
}

export const chroma = lab => Math.hypot(lab.a, lab.b)
export const hue = lab => ((Math.atan2(lab.b, lab.a) * 180) / Math.PI + 360) % 360

/** WCAG 2 relative luminance of [r, g, b] 0–255. */
export function luminance(rgb) {
  const [r, g, b] = rgb.map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2 contrast ratio. */
export function contrast(first, second) {
  const [hi, lo] = [luminance(first), luminance(second)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export const hex = rgb => `#${rgb.map(v => v.toString(16).padStart(2, '0')).join('')}`

/**
 * k-means in OKLab over [r, g, b] pixels, seeded deterministically from
 * lightness quantiles. Returns clusters sorted by weight, each with its mean
 * colour, OKLab value and share of the pixels.
 */
export function quantize(pixels, k = 6, rounds = 12) {
  const points = pixels.map(rgb => ({ rgb, lab: rgbToOklab(rgb) }))
  const distance = (p, c) => (p.l - c.l) ** 2 + (p.a - c.a) ** 2 + (p.b - c.b) ** 2
  // Farthest-point seeding from the median-lightness pixel: deterministic, and a
  // small saturated region (the accent) gets its own centre instead of merging.
  const byLightness = [...points].sort((x, y) => x.lab.l - y.lab.l)
  let centres = [{ ...byLightness[Math.floor(byLightness.length / 2)].lab }]
  while (centres.length < Math.min(k, points.length)) {
    let far = points[0].lab
    let farDistance = -1
    for (const { lab } of points) {
      const nearest = Math.min(...centres.map(centre => distance(lab, centre)))
      if (nearest > farDistance) {
        farDistance = nearest
        far = lab
      }
    }
    centres.push({ ...far })
  }
  let labels = new Array(points.length).fill(0)
  for (let round = 0; round < rounds; round++) {
    labels = points.map(({ lab }) => {
      let best = 0
      for (let i = 1; i < centres.length; i++)
        if (distance(lab, centres[i]) < distance(lab, centres[best])) best = i
      return best
    })
    centres = centres.map((centre, i) => {
      const members = points.filter((_, index) => labels[index] === i)
      if (members.length === 0) return centre
      const sum = members.reduce(
        (acc, { lab }) => ({ l: acc.l + lab.l, a: acc.a + lab.a, b: acc.b + lab.b }),
        { l: 0, a: 0, b: 0 }
      )
      return { l: sum.l / members.length, a: sum.a / members.length, b: sum.b / members.length }
    })
  }
  return centres
    .map((centre, i) => {
      const members = points.filter((_, index) => labels[index] === i)
      if (members.length === 0) return null
      const mean = [0, 1, 2].map(channel =>
        Math.round(members.reduce((acc, { rgb }) => acc + rgb[channel], 0) / members.length)
      )
      return { rgb: mean, lab: rgbToOklab(mean), weight: members.length / points.length }
    })
    .filter(Boolean)
    .sort((x, y) => y.weight - x.weight)
}

/** The ramp steps of the auto brand (theme/core/auto-primary.ts), the blue ramp's chroma at saturation 0.9. */
export const RAMP_STEPS = [
  { step: 50, l: 0.982, c: 0.014 },
  { step: 100, l: 0.96, c: 0.029 },
  { step: 200, l: 0.913, c: 0.053 },
  { step: 300, l: 0.856, c: 0.081 },
  { step: 400, l: 0.782, c: 0.118 },
  { step: 500, l: 0.619, c: 0.207 },
  { step: 600, l: 0.508, c: 0.195 },
  { step: 700, l: 0.388, c: 0.172 },
  { step: 800, l: 0.283, c: 0.144 },
  { step: 900, l: 0.177, c: 0.11 },
  { step: 950, l: 0.106, c: 0.074 },
]

/** A brand ramp at the accent's hue; chroma scales with the accent's own (blue's 500 is 0.207). */
export function accentRamp(accentLab) {
  const scale = Math.min(1.2, chroma(accentLab) / 0.207)
  const h = hue(accentLab)
  return RAMP_STEPS.map(({ step, l, c }) => ({ step, rgb: oklchToRgb(l, c * scale, h) }))
}

/** The foreground --a63-action-primary-foreground picks on a fill: the CSS step at oklch l 0.57. */
export function actionForeground(fillRgb) {
  const { l, a, b } = rgbToOklab(fillRgb)
  const h = hue({ a, b })
  const c = chroma({ a, b }) * 0.06
  return l < 0.57 ? oklchToRgb(0.985, c, h) : oklchToRgb(0.15, c, h)
}

/** Moves a colour along OKLab lightness, keeping its hue and chroma, until it reaches `ratio` on `against`. */
export function pushToContrast(rgb, against, ratio) {
  const lab = rgbToOklab(rgb)
  // Away from `against`: lighter on a dark colour, darker on a light one.
  const lighter = luminance(against) < 0.18
  let current = rgb
  for (let l = lab.l; l >= 0 && l <= 1; l += lighter ? 0.01 : -0.01) {
    current = oklchToRgb(l, chroma(lab), hue(lab))
    if (contrast(current, against) >= ratio) return current
  }
  return lighter ? [255, 255, 255] : [0, 0, 0]
}

/** Tertiary text on its least favourable ground: AA with a little room. */
const TERTIARY_CONTRAST = 4.6
/** Secondary over tertiary, as contrast ratios: the target. The floor the themes keep is 1.3. */
const TEXT_STEP = 1.35

/**
 * The theme fills the plate's text also sits on: only the page is the plate's, while the panel,
 * the field fill and the muted fill keep the theme's. These are the least favourable of them,
 * untinted, across every theme, brand and surface palette of @atom63/styles: the darkest light
 * fill (mauve's muted one) and the lightest dark one (Modern's muted fill). contrast-invariants.browser.test.ts
 * fails if a theme fill goes past them.
 */
export const THEME_SURFACES = { light: [242, 239, 243], dark: [38, 38, 38] }

/**
 * Themes whose own fills lie far past that bound, so holding every theme's text to them would
 * darken it for no reason. The scope picks text for each apart, inside that theme only. Retro is
 * the mid grey of Windows 95, and its charcoal lightens where a button is held. Terminal's dim
 * blocks are the phosphor a step down, not a grey. Windows is a lighter dark than Modern, as Windows 11 is.
 * macOS has a page of #1e1e1e, so its muted fill is lighter too.
 */
export const THEME_SURFACES_APART = {
  retro: { light: [190, 190, 190], dark: [73, 73, 73] },
  terminal: { light: [225, 225, 225], dark: [38, 38, 38] },
  macos: { light: [242, 239, 243], dark: [42, 42, 42] },
  windows: { light: [232, 232, 232], dark: [55, 55, 55] },
}

/**
 * The ramp --a63-brand-* falls back to on a plate scope with no accent (brand-ramp.css maps an
 * unset --color-auto-* to blue). contrast-invariants.browser.test.ts fails if blue moves.
 */
export const FALLBACK_RAMP = [
  [50, [239, 252, 255]],
  [100, [221, 247, 255]],
  [200, [191, 234, 255]],
  [300, [157, 216, 255]],
  [400, [118, 191, 255]],
  [500, [44, 127, 255]],
  [600, [5, 93, 210]],
  [700, [0, 57, 158]],
  [800, [0, 29, 111]],
  [900, [0, 4, 64]],
  [950, [0, 0, 30]],
].map(([step, rgb]) => ({ step, rgb }))

/**
 * How the scope's text and the theme fills move with --a63-surface-tint, per side of the page tone.
 * Text mixes `share` of the tint toward a brand step (secondary further than tertiary, so the step
 * holds), as the theme greys do; the fills mix all of it toward theirs. The fill bound is the least
 * favourable untinted fill mixed toward the least favourable target of panel, field and muted:
 * brand 200 (the light muted fill) and brand 800 (the dark muted and overlay fills).
 */
const SIDES = {
  light: { secondary: 900, tertiary: 800, fill: 200, lighter: false },
  dark: { secondary: 50, tertiary: 100, fill: 800, lighter: true },
}
/** The tint mix shares tried, the theme's first. A smaller one keeps text closer to its picked colour. */
const TEXT_TINT_SHARES = [0.3, 0.2, 0.1, 0]
/**
 * The tints the text is checked at. Contrast is not monotone in the tint (the text and the fill
 * both move), so the whole range is sampled rather than its ends alone.
 */
const TINTS = Array.from({ length: 21 }, (_, i) => i * 5)

/** Mixes `share` of `second` into `first` in OKLab, as CSS color-mix(in oklab) does. */
export function mixOklab(first, second, share) {
  const a = rgbToOklab(first)
  const b = rgbToOklab(second)
  return oklabToLinear({
    l: a.l + (b.l - a.l) * share,
    a: a.a + (b.a - a.a) * share,
    b: a.b + (b.b - a.b) * share,
  }).map(fromLinear)
}

/** Moves a colour along OKLab lightness, away from its ground, until `ok` holds; null if it never does. */
function pushUntil(rgb, lighter, ok) {
  const lab = rgbToOklab(rgb)
  for (let l = lab.l; l >= -1e-9 && l <= 1 + 1e-9; l += lighter ? 0.01 : -0.01) {
    const current = oklchToRgb(Math.min(1, Math.max(0, l)), chroma(lab), hue(lab))
    if (ok(current)) return current
  }
  return null
}

/**
 * Picks tertiary and secondary for one side of the page tone: tertiary at TERTIARY_CONTRAST and
 * secondary at 4.5:1 and TEXT_STEP times tertiary, on the page tone and the tinted theme fill
 * bound, at every sampled tint, after the CSS tint mix. Tries the theme's tint share first and
 * smaller ones after; returns the worst measures of the pick.
 */
function pickText({ tone, ink, fill, ramp, side }) {
  const { lighter, ...steps } = SIDES[side]
  const brand = step => ramp.find(entry => entry.step === step).rgb
  const groundsAt = t => [tone, mixOklab(fill, brand(steps.fill), t / 100)]
  const at = (rgb, step, share, t) => mixOklab(rgb, brand(step), (share * t) / 100)
  const worst = (rgb, step, share) =>
    Math.min(...TINTS.flatMap(t => groundsAt(t).map(g => contrast(at(rgb, step, share, t), g))))
  const stepOf = (secondary, tertiary, share) =>
    Math.min(
      ...TINTS.flatMap(t =>
        groundsAt(t).map(
          g =>
            contrast(at(secondary, steps.secondary, share, t), g) /
            contrast(at(tertiary, steps.tertiary, share, t), g)
        )
      )
    )
  let last
  for (const share of TEXT_TINT_SHARES) {
    const tertiary = pushUntil(
      mix(ink, tone, 0.5),
      lighter,
      rgb => worst(rgb, steps.tertiary, share) >= TERTIARY_CONTRAST
    )
    const secondary =
      tertiary &&
      pushUntil(
        mix(ink, tone, 0.72),
        lighter,
        rgb =>
          worst(rgb, steps.secondary, share) >= 4.5 && stepOf(rgb, tertiary, share) >= TEXT_STEP
      )
    const pick = {
      share,
      tertiary: tertiary ?? ink,
      secondary: secondary ?? ink,
    }
    pick.tertiaryWorst = worst(pick.tertiary, steps.tertiary, share)
    pick.secondaryWorst = worst(pick.secondary, steps.secondary, share)
    pick.step = stepOf(pick.secondary, pick.tertiary, share)
    if (tertiary && secondary) return pick
    last = pick
  }
  return last
}

const mix = (first, second, share) =>
  first.map((v, i) => Math.round(v * share + second[i] * (1 - share)))

/**
 * Picks the roles from the clusters of the whole plate and of its safe area
 * (the calm region the headline sits on), then checks and, for the ink and the
 * secondary text, adjusts contrast.
 *
 * - page tone: the heaviest cluster of the safe area;
 * - deep ink: the darkest cluster on a light page tone, the lightest on a dark one;
 * - accent: the most chromatic cluster holding at least 0.5% of the plate,
 *   when its OKLCH chroma reaches 0.06 (else the plate keeps the theme brand).
 *
 * Returns the roles, the ramp, every checked pair and the problems that make
 * the palette unusable.
 */
export function platePalette({ plate, safeArea, surfaces = THEME_SURFACES }) {
  const page = safeArea[0]
  const mode = page.lab.l >= 0.6 ? 'light' : 'dark'
  // The ink sits on the far side of the page tone: the darkest cluster on a light
  // plate, the lightest on a dark one.
  const ink = [...plate].sort((x, y) =>
    mode === 'light' ? x.lab.l - y.lab.l : y.lab.l - x.lab.l
  )[0]
  const accent = plate
    .filter(cluster => cluster.weight >= 0.005 && chroma(cluster.lab) >= 0.06)
    .sort((x, y) => chroma(y.lab) - chroma(x.lab))[0]
  const notes = []

  const inkRgb = pushToContrast(ink.rgb, page.rgb, 7)
  if (hex(inkRgb) !== hex(ink.rgb))
    notes.push(`ink moved from ${hex(ink.rgb)} to ${hex(inkRgb)} to reach 7:1 on the page tone`)
  const [light, dark] =
    luminance(page.rgb) > luminance(inkRgb) ? [page.rgb, inkRgb] : [inkRgb, page.rgb]
  const ramp = accent ? accentRamp(accent.lab) : null
  // Tertiary (placeholders, meta) at WCAG AA, and secondary a clear step above it, on the page
  // tone and the theme fills (the panel, field and muted fills keep the theme's), checked after
  // the tint mix the stylesheet applies. The scope sets both: the theme's tertiary could be as
  // dark as the plate's secondary.
  const textRamp = ramp ?? FALLBACK_RAMP
  const onLight = pickText({
    tone: light,
    ink: dark,
    fill: surfaces.light,
    ramp: textRamp,
    side: 'light',
  })
  const onDark = pickText({
    tone: dark,
    ink: light,
    fill: surfaces.dark,
    ramp: textRamp,
    side: 'dark',
  })
  const apart = Object.fromEntries(
    Object.entries(THEME_SURFACES_APART).map(([theme, fills]) => [
      theme,
      {
        light: pickText({
          tone: light,
          ink: dark,
          fill: fills.light,
          ramp: textRamp,
          side: 'light',
        }),
        dark: pickText({ tone: dark, ink: light, fill: fills.dark, ramp: textRamp, side: 'dark' }),
      },
    ])
  )
  const { secondary: secondaryOnLight, tertiary: tertiaryOnLight } = onLight
  const { secondary: secondaryOnDark, tertiary: tertiaryOnDark } = onDark
  if (onLight.share !== 0.3 || onDark.share !== 0.3)
    notes.push(
      `text follows ${onLight.share} (light) and ${onDark.share} (dark) of the tint, not 0.3, to keep its contrast`
    )
  const action = ramp?.find(entry => entry.step === 600).rgb
  const pairs = [
    { pair: 'primary text on light surface', ratio: contrast(dark, light), minimum: 4.5 },
    // Secondary and tertiary: the worst over every sampled tint, on the page tone and the fills.
    { pair: 'secondary text on light surface', ratio: onLight.secondaryWorst, minimum: 4.5 },
    { pair: 'secondary text on dark surface', ratio: onDark.secondaryWorst, minimum: 4.5 },
    { pair: 'tertiary text on light surface', ratio: onLight.tertiaryWorst, minimum: 4.5 },
    { pair: 'tertiary text on dark surface', ratio: onDark.tertiaryWorst, minimum: 4.5 },
    { pair: 'secondary over tertiary on light surface', ratio: onLight.step, minimum: 1.3 },
    { pair: 'secondary over tertiary on dark surface', ratio: onDark.step, minimum: 1.3 },
  ]
  if (action) {
    const foreground = actionForeground(action)
    pairs.push(
      // Actions sit on the page tone; the ramp's 600 step is the fill in both modes.
      {
        pair: 'primary action (brand 600) on the page tone',
        ratio: contrast(action, page.rgb),
        minimum: 3,
      },
      { pair: 'text on the primary action', ratio: contrast(foreground, action), minimum: 4.5 }
    )
  } else {
    notes.push('no chromatic cluster reaches chroma 0.06: the scope keeps the theme brand')
  }
  for (const [theme, picks] of Object.entries(apart))
    for (const [side, pick] of Object.entries(picks))
      pairs.push(
        { pair: `secondary text on ${side} ${theme}`, ratio: pick.secondaryWorst, minimum: 4.5 },
        { pair: `tertiary text on ${side} ${theme}`, ratio: pick.tertiaryWorst, minimum: 4.5 }
      )
  const problems = pairs
    .filter(({ ratio, minimum }) => ratio < minimum)
    .map(({ pair, ratio, minimum }) => `${pair}: ${ratio.toFixed(2)}:1, needs ${minimum}:1`)

  return {
    mode,
    roles: {
      page: page.rgb,
      ink: inkRgb,
      accent: accent?.rgb ?? null,
      neutrals: plate
        .filter(c => c !== page && c !== ink && c !== accent)
        .slice(0, 2)
        .map(c => c.rgb),
    },
    surfaces: { light, dark, secondaryOnLight, secondaryOnDark, tertiaryOnLight, tertiaryOnDark },
    apart,
    textTint: { light: onLight.share, dark: onDark.share },
    ramp,
    pairs,
    notes,
    problems,
  }
}

const rgbCss = ([r, g, b]) => `rgb(${r} ${g} ${b})`
const switched = (light, dark) =>
  `var(--a63-if-light, ${rgbCss(light)}) var(--a63-if-dark, ${rgbCss(dark)})`
/* Text that follows --a63-surface-tint as the theme greys do: three tenths of it toward a
   brand step (darker on light, lighter on dark), so it keeps contrast as the surfaces tint. */
const tinted = (rgb, step, share) =>
  share === 0
    ? rgbCss(rgb)
    : `color-mix(in oklab, ${rgbCss(rgb)} calc(100% - var(--a63-surface-tint) * ${share}), var(--a63-brand-${step}) calc(var(--a63-surface-tint) * ${share}))`
const switchedText = (light, dark, [lightStep, darkStep], shares) =>
  `var(--a63-if-light, ${tinted(light, lightStep, shares.light)}) var(--a63-if-dark, ${tinted(dark, darkStep, shares.dark)})`

/** The scoped stylesheet for `[data-a63-plate='<id>']`. */
export function plateScopeCss(id, palette, source) {
  if (!/^[a-z0-9-]+$/.test(id))
    throw new Error(`plate id "${id}" must be lowercase letters, digits and dashes`)
  const scope = `[data-a63-plate='${id}']`
  const { light, dark, secondaryOnLight, secondaryOnDark, tertiaryOnLight, tertiaryOnDark } =
    palette.surfaces
  const lines = [
    '/*',
    ` * Generated by scripts/design-system/plate-palette.mjs from ${source}. Do not edit; rerun it.`,
    ` * Roles: page ${hex(palette.roles.page)}, ink ${hex(palette.roles.ink)}, accent ${palette.roles.accent ? hex(palette.roles.accent) : 'none (theme brand)'}.`,
    ` * Use on an element with data-a63-plate="${id}" data-a63-brand="auto"; suggested mode: ${palette.mode}.`,
    ' * A nested [data-a63-mode="dark"] section swaps the page tone and the ink (the dark band).',
    ' */',
  ]
  if (palette.ramp) {
    lines.push(
      `${scope} {`,
      ...palette.ramp.map(({ step, rgb }) => `  --color-auto-${step}: ${rgbCss(rgb)};`),
      '}',
      ''
    )
  }
  lines.push(
    // [data-a63-brand] lifts the scope above the semantics rescope rule at any load order.
    `${scope}[data-a63-brand],`,
    `${scope} [data-a63-mode] {`,
    `  --a63-surface-page: ${switched(light, dark)};`,
    `  --a63-text-primary: ${switched(dark, light)};`,
    // Secondary moves toward a further step than tertiary, so the step between them holds.
    `  --a63-text-secondary: ${switchedText(secondaryOnLight, secondaryOnDark, [900, 50], palette.textTint)};`,
    `  --a63-text-tertiary: ${switchedText(tertiaryOnLight, tertiaryOnDark, [800, 100], palette.textTint)};`,
    // The hover plate steps off the scope's own page tone, which can sit at the theme plate's lightness.
    `  --a63-surface-control-hover: var(--a63-if-light, oklab(from var(--a63-surface-page) calc(l - 0.03) a b / 0.8)) var(--a63-if-dark, oklab(from var(--a63-surface-page) calc(l - 0.06) a b / 0.8));`,
    '}',
    ''
  )
  for (const [theme, { light: l, dark: d }] of Object.entries(palette.apart)) {
    const inTheme = `[data-a63-theme='${theme}']`
    const shares = { light: l.share, dark: d.share }
    lines.push(
      `${inTheme}${scope}[data-a63-brand],`,
      `${inTheme} ${scope}[data-a63-brand],`,
      `${inTheme}${scope} [data-a63-mode],`,
      `${inTheme} ${scope} [data-a63-mode] {`,
      `  --a63-text-secondary: ${switchedText(l.secondary, d.secondary, [900, 50], shares)};`,
      `  --a63-text-tertiary: ${switchedText(l.tertiary, d.tertiary, [800, 100], shares)};`,
      // These themes' faces sit a full step off the page tone, so the hover plate is a wash of the
      // ink, which stands apart from both.
      '  --a63-surface-control-hover: color-mix(in oklab, var(--a63-text-primary) 5%, transparent);',
      '}',
      ''
    )
  }
  return lines.join('\n')
}
