import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  brands,
  computedKey,
  createResolver,
  selectionKey,
  skins,
  surfaces,
} from './lib/theme-graph.mjs'

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifestPath = resolve(packageRoot, '../styles/generated/atom63.tokens.json')
const figmaModelPath = resolve(packageRoot, '../styles/generated/atom63.figma-sync.json')
const outputPath = resolve(packageRoot, 'Sources/Atom63UI/Generated/Atom63Tokens.generated.swift')
const graphOutputPath = resolve(
  packageRoot,
  'Sources/Atom63UI/Generated/AtomTokenGraph.generated.swift'
)
const fixtureOutputPath = resolve(
  packageRoot,
  'Tests/Atom63UITests/AtomThemeFixture.generated.swift'
)
const computedValuesPath = resolve(packageRoot, '../styles/generated/atom63.computed-values.json')

/*
 * Every value comes from the @atom63/styles token manifest, the one interface
 * all renderers read. The manifest records each declaration with its selector
 * scope and media conditions, so the iOS control ramp owned by the
 * `[data-a63-design-language='ios']` block is looked up here instead of being
 * restated in Swift or re-parsed from CSS.
 */
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))

/*
 * Colors come from the Figma sync model instead: @atom63/styles resolves every
 * semantic token there per mode in Chromium, so iOS, Figma and the web read the
 * same values. Axes other than light/dark use the defaults an app starts with.
 */
const figmaModel = JSON.parse(await readFile(figmaModelPath, 'utf8'))
const computedValues = JSON.parse(await readFile(computedValuesPath, 'utf8'))
const graph = createResolver(figmaModel, computedValues)
/* The static colors are the selection an app starts with. */
const defaultSelection = { skin: 'modern', brand: 'b1', surface: 'n1' }

const rootBlock = {
  label: ':root',
  matches: entry => !entry.conditions && /(^|,\s*):root(\s*,|$)/.test(entry.scope),
}
const iosBlock = {
  label: "[data-a63-design-language='ios']",
  matches: entry => !entry.conditions && entry.scope.includes("[data-a63-design-language='ios']"),
}
/* A phone screen; every iOS screen is one, so iOS layout values come from here. */
const phoneBlock = {
  label: "[data-a63-form-factor='phone']",
  matches: entry =>
    !entry.conditions && /(^|,\s*)\[data-a63-form-factor='phone'\](\s*,|$)/.test(entry.scope),
}
const coarseBlock = {
  label: '@media (pointer: coarse)',
  matches: entry => entry.conditions?.includes('@media (pointer: coarse)') ?? false,
}

function blockValue(block, name) {
  const entry = manifest.entries.find(
    candidate => candidate.name === name && block.matches(candidate)
  )
  if (!entry) throw new Error(`Missing --${name} in ${block.label} of the token manifest`)
  return entry.value
}

const spaceUnitPx = Number(/^([\d.]+)px$/.exec(declaration('spacing-1'))?.[1])
if (!Number.isFinite(spaceUnitPx)) {
  throw new Error('Expected --spacing-1 to be a pixel value')
}

/** The expression inside `round(nearest, <expression>, 1px)`, which web uses for whole pixels. */
const unrounded = value => /^round\(nearest, (.+), 1px\)$/.exec(value)?.[1] ?? value

/** `calc(var(--a63-space-unit) * 11)` → 44, also inside `round(nearest, …, 1px)` */
function spaceUnits(block, name) {
  const value = blockValue(block, name)
  const match = /^calc\(var\(--a63-space-unit\) \* ([\d.]+)\)$/.exec(unrounded(value))
  if (!match) throw new Error(`Expected --${name} to be a space-unit multiple, received ${value}`)
  return Math.round(Number(match[1]) * spaceUnitPx)
}

/** `var(--a63-space-3_5)` → 14 */
function spaceToken(block, name) {
  const value = blockValue(block, name)
  const match = /^var\(--a63-space-([\d_]+)\)$/.exec(unrounded(value))
  if (!match) throw new Error(`Expected --${name} to be a space token, received ${value}`)
  return Math.round(Number(match[1].replace('_', '.')) * spaceUnitPx)
}

/** `2.75rem` → 44 */
function rem(block, name) {
  const value = blockValue(block, name)
  const match = /^([\d.]+)rem$/.exec(value)
  if (!match) throw new Error(`Expected --${name} to be a rem value, received ${value}`)
  return Number(match[1]) * 16
}

/** `scale(0.97)` → 0.97 */
function pressScale(block) {
  const value = blockValue(block, 'a63-control-press-transform')
  const match = /^scale\(([\d.]+)\)$/.exec(value)
  if (!match) throw new Error(`Expected iOS press transform to be scale(), received ${value}`)
  return Number(match[1])
}

function easing(name) {
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(blockValue(rootBlock, name))
  if (!match) throw new Error(`Missing cubic-bezier --${name}`)
  const parts = match[1].split(',').map(part => Number(part.trim()))
  if (parts.length !== 4 || parts.some(part => !Number.isFinite(part))) {
    throw new Error(`Malformed cubic-bezier --${name}`)
  }
  return parts
}

const sizes = ['xs', 'sm', 'md', 'lg', 'xl']
const controlHeights = Object.fromEntries(
  sizes.map(size => [size, spaceUnits(iosBlock, `a63-control-height-${size}`)])
)
const controlPadding = Object.fromEntries(
  sizes.map(size => [size, spaceToken(iosBlock, `a63-control-padding-inline-${size}`)])
)
const pageGutter = spaceToken(phoneBlock, 'a63-page-gutter')
const controlMinSize = rem(coarseBlock, 'a63-control-min-size')
const controlMinTarget = rem(coarseBlock, 'a63-control-min-target')
const controlPressScale = pressScale(iosBlock)
const controlEase = easing('ease-emphasized')
const actionDisabledOpacity = Number(blockValue(rootBlock, 'a63-action-disabled-opacity'))
if (!Number.isFinite(actionDisabledOpacity)) {
  throw new Error('Missing --a63-action-disabled-opacity in the action contract')
}

function declaration(name) {
  return blockValue(rootBlock, name)
}

function pixels(name) {
  const value = declaration(name)
  const match = value.match(/^([\d.]+)px$/)
  if (!match) {
    throw new Error(`Expected --${name} to be a pixel value, received ${value}`)
  }
  return Number(match[1])
}

function milliseconds(name) {
  const value = declaration(name)
  const match = value.match(/^([\d.]+)ms$/)
  if (!match) {
    throw new Error(`Expected --${name} to be a millisecond value, received ${value}`)
  }
  return Number(match[1])
}

function components({ r, g, b, a }) {
  return `AtomColorComponents(red: ${r}, green: ${g}, blue: ${b}, opacity: ${a})`
}

function dynamicColor(token) {
  const color = mode => components(graph.resolve(token, { ...defaultSelection, mode }))
  return `AtomDynamicColor(light: ${color('light')}, dark: ${color('dark')})`
}

/* Each Swift color is one web semantic or contract token. */
const colors = {
  surfacePage: '--a63-surface-page',
  surfacePanel: '--a63-surface-panel',
  surfaceMuted: '--a63-surface-muted',
  surfaceControl: '--a63-surface-control',
  surfaceOverlay: '--a63-surface-overlay',
  textPrimary: '--a63-text-primary',
  textSecondary: '--a63-text-secondary',
  textAccent: '--a63-text-accent',
  textDanger: '--a63-text-danger',
  borderSubtle: '--a63-border-subtle',
  borderControl: '--a63-border-control',
  borderInput: '--a63-border-input',
  actionPrimary: '--a63-action-primary',
  actionPrimaryPressed: '--a63-action-primary-hover',
  actionPrimaryForeground: '--a63-action-primary-foreground',
  actionNeutral: '--a63-action-neutral',
  actionNeutralForeground: '--a63-action-neutral-foreground',
  actionDanger: '--a63-action-danger',
  actionDangerForeground: '--a63-action-danger-foreground',
  actionDisabledBackground: '--a63-action-disabled-background',
  actionDisabledForeground: '--a63-action-disabled-foreground',
  actionDisabledBorder: '--a63-action-disabled-border',
  statusInfo: '--a63-status-info',
  statusSuccess: '--a63-status-success',
  statusWarning: '--a63-status-warning',
  statusDanger: '--a63-status-danger',
  focusRing: '--a63-focus-ring',
  scrim: '--a63-scrim',
  mediaStage: '--a63-media-stage',
  mediaScrim: '--a63-media-scrim',
  onMediaForeground: '--a63-on-media-foreground',
  onMediaSurface: '--a63-on-media-surface',
  onMediaSurfaceStrong: '--a63-on-media-surface-strong',
  onMediaBorder: '--a63-on-media-border',
  onMediaRing: '--a63-on-media-ring',
  onMediaVeil: '--a63-on-media-veil',
  onMediaVeilStrong: '--a63-on-media-veil-strong',
  // The switch track when off: the web recipe falls back to surface-muted.
  selectionTrackOff: '--a63-surface-muted',
  selectionThumb: '--a63-selection-thumb',
  skeletonHighlight: '--a63-skeleton-highlight',
  // The brand ramp steps the gradients draw (--a63-gradient-brand*, AtomGradients.swift).
  brand50: '--a63-brand-50',
  brand100: '--a63-brand-100',
  brand500: '--a63-brand-500',
  brand700: '--a63-brand-700',
  brand800: '--a63-brand-800',
  // The widget contract: the card face, its text, the hairline and the rim around it.
  widgetBackground: '--a63-widget-background-color',
  widgetForeground: '--a63-widget-foreground',
  widgetBorder: '--a63-widget-border-color',
  widgetRim: '--a63-widget-rim-color',
}

/*
 * Every public color (styles' src/tokens/public-tier.json) reaches Swift. The
 * names above stay as they are; any public color they do not cover is added
 * under its token name in lower camel case (--a63-category-green-subtle →
 * categoryGreenSubtle), so a token joining the public tier joins AtomTokens.Color.
 */
const publicTier = JSON.parse(
  await readFile(resolve(packageRoot, '../styles/src/tokens/public-tier.json'), 'utf8')
)
const colorGroups = ['roles', 'brand', 'media', 'category']
const swiftName = token =>
  token.replace(/^--a63-/, '').replace(/-(\w)/g, (_, letter) => letter.toUpperCase())
const mappedTokens = new Set(Object.values(colors))
for (const group of publicTier.groups.filter(group => colorGroups.includes(group.id))) {
  for (const token of Object.keys(group.tokens)) {
    if (mappedTokens.has(token)) continue
    const name = swiftName(token)
    if (colors[name])
      throw new Error(`${token} would take AtomTokens.Color.${name}, which reads ${colors[name]}`)
    colors[name] = token
    mappedTokens.add(token)
  }
}

/*
 * The public groups with no Swift value, and why. Any other public group fails
 * the generator until it reaches Swift or is listed here.
 */
const notOnIOS = {
  scale: 'Dynamic Type and the density environment scale iOS; there is no root multiplier.',
  environment:
    'SwiftUI lays out inside the safe area itself; the page gutter reaches iOS as AtomTokens.Layout.pageGutter.',
  layers: 'SwiftUI stacks by view order and presentation, not z-index.',
  radius:
    'AtomTokens.Radius carries the steps the components draw; the ladder scales with --radius-multiplier, which iOS does not have.',
  elevation:
    'Floating iOS surfaces use system materials and presentation shadows; the web shadow stacks are not ported yet.',
  'overlay-placement':
    'Sheets and dialogs are presented by SwiftUI, which places them and keeps them clear of tab and tool bars itself.',
}
const onIOS = [...colorGroups, 'motion', 'spacing']
for (const group of publicTier.groups) {
  if (!onIOS.includes(group.id) && !notOnIOS[group.id]) {
    throw new Error(
      `The public group "${group.id}" has no Swift tokens. Generate them in generate-swift-tokens.mjs or list it in notOnIOS with a reason.`
    )
  }
}

/* The public motion set (D7): five durations and three curves, from --a63-motion-*. */
const motionGroup = publicTier.groups.find(group => group.id === 'motion')
const motionDurations = Object.keys(motionGroup.tokens)
  .filter(token => token.startsWith('--a63-motion-duration-'))
  .map(token => [token.replace('--a63-motion-duration-', ''), resolvedMilliseconds(token.slice(2))])
const motionEases = Object.keys(motionGroup.tokens)
  .filter(token => token.startsWith('--a63-motion-ease-'))
  .map(token => [token.replace('--a63-motion-ease-', ''), resolvedEasing(token.slice(2))])
if (motionDurations.length + motionEases.length !== Object.keys(motionGroup.tokens).length) {
  throw new Error('The public motion group holds a token that is neither a duration nor a curve')
}

/* The public springs, from @atom63/styles src/motion/springs.json (the same file MOTION_SPRING is generated from). */
const motionSprings = Object.entries(
  JSON.parse(await readFile(resolve(packageRoot, '../styles/src/motion/springs.json'), 'utf8'))
    .springs
)

/** The :root value of a token, following `var()` aliases. */
function resolvedValue(name, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Circular reference resolving --${name}`)
  seen.add(name)
  const value = declaration(name).trim()
  const alias = /^var\(--([\w-]+)\)$/.exec(value)
  return alias ? resolvedValue(alias[1], seen) : value
}
function resolvedMilliseconds(name) {
  const value = resolvedValue(name)
  const match = /^([\d.]+)(ms|s)$/.exec(value)
  if (!match) throw new Error(`Expected --${name} to be a duration, received ${value}`)
  return match[2] === 's' ? Number(match[1]) * 1000 : Number(match[1])
}
function resolvedEasing(name) {
  const value = resolvedValue(name)
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(value)
  const parts = match?.[1].split(',').map(part => Number(part.trim()))
  if (!parts || parts.length !== 4 || parts.some(part => !Number.isFinite(part))) {
    throw new Error(`Expected --${name} to be a cubic-bezier(), received ${value}`)
  }
  return parts
}

const spaces = {
  x1: 'spacing-1',
  x2: 'spacing-2',
  x3: 'spacing-3',
  x4: 'spacing-4',
  x5: 'spacing-5',
  x6: 'spacing-6',
}

/*
 * The public spacing hierarchy (--a63-spacing-*): the steps a layout is spaced
 * from, measured ink to ink (docs page 'Spacing').
 */
const spacingGroup = publicTier.groups.find(group => group.id === 'spacing')
const spacings = Object.fromEntries(
  Object.keys(spacingGroup.tokens).map(token => {
    const name = token.replace(/^--a63-spacing-/, '')
    return [name, spaceToken(rootBlock, token.slice(2))]
  })
)

const radii = {
  small: 'rounded-sm',
  medium: 'rounded-md',
  large: 'rounded-lg',
  extraLarge: 'rounded-xl',
}

/*
 * Widget geometry. The radius is --radius-xl while no theme sets
 * --a63-overlay-radius; the rim width is set per theme.
 */
if (declaration('a63-widget-radius') !== 'var(--a63-overlay-radius, var(--radius-xl))') {
  throw new Error(
    '--a63-widget-radius changed; update the widget radius in generate-swift-tokens.mjs'
  )
}
if (manifest.entries.some(entry => entry.name === 'a63-overlay-radius')) {
  throw new Error('A theme now sets --a63-overlay-radius; generate the widget radius per skin')
}
function widgetRimWidth(skin) {
  const themed = manifest.entries.find(
    entry =>
      entry.name === 'a63-widget-rim-width' &&
      !entry.conditions &&
      entry.scope === `[data-a63-theme='${skin}']`
  )
  const value = themed?.value ?? declaration('a63-widget-rim-width')
  const match = /^([\d.]+)px$/.exec(value)
  if (!match) throw new Error(`Expected --a63-widget-rim-width to be pixels, received ${value}`)
  return Number(match[1])
}

/*
 * The gradients iOS draws in AtomGradients.swift, with the Swift API for each
 * (the agent index reads it). Swift cannot read a CSS gradient, so each one is
 * pinned here and the generator fails when its CSS changes, until
 * AtomGradients.swift follows.
 */
const gradients = {
  'a63-gradient-brand': {
    swift: 'AtomThemeColors.brandGradient(for:)',
    css: 'linear-gradient(135deg, var(--a63-brand-500), var(--a63-brand-700))',
  },
  'a63-gradient-brand-subtle': {
    swift: 'AtomThemeColors.brandSubtleGradient(for:)',
    css: 'linear-gradient(135deg, var(--a63-brand-50), var(--a63-brand-100))',
  },
  'a63-gradient-brand-fade': {
    swift: 'AtomThemeColors.brandFadeGradient(for:)',
    css: 'linear-gradient( to bottom, var(--a63-brand-800), var(--a63-brand-700) var(--a63-gradient-brand-fade-dark-zone), var(--a63-surface-page) )',
  },
  'a63-gradient-scrim': {
    swift: 'AtomTokens.Gradient.scrim',
    css: 'linear-gradient( to bottom, transparent, color-mix(in oklch, black 60%, transparent) )',
  },
}
for (const [name, { css }] of Object.entries(gradients)) {
  const values = new Set(
    manifest.entries.filter(entry => entry.name === name && !entry.conditions).map(e => e.value)
  )
  if (values.size !== 1 || !values.has(css)) {
    throw new Error(`--${name} changed; update AtomGradients.swift and generate-swift-tokens.mjs`)
  }
}
/** `50%` → 0.5 */
function fraction(name) {
  const match = /^([\d.]+)%$/.exec(declaration(name))
  if (!match) throw new Error(`Expected --${name} to be a percentage`)
  return Number(match[1]) / 100
}
const brandFadeDarkZone = fraction('a63-gradient-brand-fade-dark-zone')
const scrimOpacity = Number(/black ([\d.]+)%/.exec(declaration('a63-gradient-scrim'))[1]) / 100

/*
 * The display text roles (type-roles.resolver.json) with the Swift API for each
 * (the agent index reads it). Each role takes its point size and weights from
 * the token manifest and the iOS text style it scales with under Dynamic Type
 * from the role's io.atom63.platforms extension.
 */
const displayRoles = {
  'a63-type-display-font-size': { swift: 'AtomDisplayRole.display', role: 'display' },
  'a63-type-display-large-font-size': {
    swift: 'AtomDisplayRole.displayLarge',
    role: 'display-large',
  },
}
const typeRoles = JSON.parse(
  await readFile(resolve(packageRoot, '../styles/src/tokens/type-roles.resolver.json'), 'utf8')
)
const typeRoleSources = Object.assign(
  {},
  ...typeRoles.sets.base.sources.map(source => source.a63.type)
)
const swiftCase = role => role.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())
const swiftWeights = { 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold', 800: 'heavy' }
function swiftWeight(name) {
  const weight = swiftWeights[declaration(name)]
  if (!weight)
    throw new Error(`Expected --${name} to be a font weight, received ${declaration(name)}`)
  return weight
}
/** `var(--typography-10xl-font-size)` → `calc(40px * var(--typography-scale, 1))` → 40 */
function typeStep(name) {
  const step = /^var\(--(typography-[\w-]+)\)$/.exec(declaration(name))?.[1]
  const match =
    step && /^calc\(([\d.]+)px \* var\(--typography-scale, 1\)\)$/.exec(declaration(step))
  if (!match) throw new Error(`Expected --${name} to read a fixed type scale step`)
  return Number(match[1])
}
const displayRoleRows = Object.values(displayRoles).map(({ role }) => {
  const textStyle =
    typeRoleSources[role]?.['font-size']?.$extensions?.['io.atom63.platforms']?.ios?.textStyle
  if (!textStyle) throw new Error(`The ${role} text role has no iOS text style`)
  return {
    role,
    case: swiftCase(role),
    size: typeStep(`a63-type-${role}-font-size`),
    weight: swiftWeight(`a63-type-${role}-font-weight`),
    strongWeight: swiftWeight(`a63-type-${role}-font-weight-strong`),
    textStyle,
  }
})

/*
 * The amount-fraction utility (utilities.css): the fraction of a display amount
 * at a share of the role size, raised by a share of its own size. It is not in
 * the token manifest, so it is read from the utility, which must keep this shape.
 */
const utilitiesCss = await readFile(
  resolve(packageRoot, '../styles/src/tailwind/utilities.css'),
  'utf8'
)
const amountFraction =
  /@utility amount-fraction \{\n {2}font-size: ([\d.]+)em;\n {2}line-height: 0;\n {2}vertical-align: ([\d.]+)em;\n\}/.exec(
    utilitiesCss
  )
if (!amountFraction) {
  throw new Error('amount-fraction changed in utilities.css; update generate-swift-tokens.mjs')
}
const [amountFractionScale, amountFractionRaise] = amountFraction.slice(1).map(Number)
/* amount-fraction-baseline (AtomAmountFraction.baseline) is the same size with no raise. */
const amountFractionBaseline =
  /@utility amount-fraction-baseline \{\n {2}font-size: ([\d.]+)em;\n {2}line-height: 0;\n {2}vertical-align: baseline;\n\}/.exec(
    utilitiesCss
  )
if (!amountFractionBaseline || Number(amountFractionBaseline[1]) !== amountFractionScale) {
  throw new Error(
    'amount-fraction-baseline must keep the amount-fraction size on the baseline; update generate-swift-tokens.mjs'
  )
}

const generated = `// Generated by Scripts/generate-swift-tokens.mjs.
// Source: the @atom63/styles token manifest and Figma sync model. Do not edit manually.

import SwiftUI

public struct AtomColorComponents: Equatable, Sendable {
    public let red: Double
    public let green: Double
    public let blue: Double
    public let opacity: Double

    public init(red: Double, green: Double, blue: Double, opacity: Double = 1) {
        self.red = red
        self.green = green
        self.blue = blue
        self.opacity = opacity
    }

    public var color: Color {
        Color(red: red, green: green, blue: blue, opacity: opacity)
    }
}

public struct AtomDynamicColor: Equatable, Sendable {
    public let light: AtomColorComponents
    public let dark: AtomColorComponents

    public init(light: AtomColorComponents, dark: AtomColorComponents) {
        self.light = light
        self.dark = dark
    }

    public func resolve(for colorScheme: ColorScheme) -> Color {
        (colorScheme == .dark ? dark : light).color
    }
}

public enum AtomTokens {
    public enum Color {
${Object.entries(colors)
  .map(
    ([name, token]) =>
      `        /// ${token}\n        public static let ${name} = ${dynamicColor(token)}`
  )
  .join('\n')}
    }

    public enum Space {
${Object.entries(spaces)
  .map(([name, token]) => `        public static let ${name}: Double = ${pixels(token)}`)
  .join('\n')}
    }

    /// The spacing hierarchy (\`--a63-spacing-*\`), in points: the closer two things
    /// belong, the smaller the step. Measure it ink to ink, not box to box.
    public enum Spacing {
${Object.entries(spacings)
  .map(([name, value]) => `        public static let ${name}: Double = ${value}`)
  .join('\n')}
    }

    public enum Radius {
${Object.entries(radii)
  .map(([name, token]) => `        public static let ${name}: Double = ${pixels(token)}`)
  .join('\n')}
    }

    /// Page layout, at the phone values (\`[data-a63-form-factor='phone']\`).
    public enum Layout {
        /// --a63-page-gutter: the inline padding between page content and the screen edge.
        public static let pageGutter: Double = ${pageGutter}
    }

    public enum Motion {
        public static let fast: Double = ${milliseconds('duration-150') / 1000}
        public static let controlFeedback: Double = ${milliseconds('duration-150') / 1000}
        public static let standard: Double = ${milliseconds('duration-250') / 1000}
        public static let skeletonShimmer: Double = ${milliseconds('duration-1500') / 1000}
        /// --ease-emphasized, the iOS design-language control feedback curve.
        public static let emphasizedControlPoints: (Double, Double, Double, Double) = (${controlEase.join(', ')})

        /// The public durations (\`--a63-motion-duration-*\`), in seconds. They do not
        /// follow Reduce Motion; check \`accessibilityReduceMotion\` at the call site.
        public enum Duration {
${motionDurations.map(([name, ms]) => `            /// --a63-motion-duration-${name}\n            public static let ${name}: Double = ${ms / 1000}`).join('\n')}
        }

        /// The public curves (\`--a63-motion-ease-*\`) as cubic-bezier control points.
        public enum Ease {
${motionEases.map(([name, points]) => `            /// --a63-motion-ease-${name}\n            public static let ${name}: (Double, Double, Double, Double) = (${points.join(', ')})`).join('\n')}
        }

        /// The public springs (\`MOTION_SPRING\` in \`@atom63/styles/motion\`). They do not
        /// follow Reduce Motion; check \`accessibilityReduceMotion\` at the call site.
        public enum Spring {
${motionSprings.map(([name, spring]) => `            /// ${spring.description}\n            public static let ${name}: Animation = .spring(duration: ${spring.duration}, bounce: ${spring.bounce})`).join('\n')}
        }
    }

    /// Gradient stops that are not colors of AtomThemeColors (AtomGradients.swift).
    public enum Gradient {
        /// --a63-gradient-brand-fade-dark-zone: the top share of a brand-fade hero
        /// that stays dark enough for on-media text and overlay controls.
        public static let brandFadeDarkZone: Double = ${brandFadeDarkZone}
        /// The dark end of --a63-gradient-scrim.
        public static let scrimEnd = AtomColorComponents(red: 0, green: 0, blue: 0, opacity: ${scrimOpacity})
    }

    /// The amount-fraction utility: the fraction of a display amount (".25" of
    /// "$13.25") at \`scale\` of the role size, its baseline raised by \`raise\` of
    /// its own size (\`font-size: 0.5em; vertical-align: 0.8em\`).
    /// \`AtomAmountFraction.baseline\` keeps \`scale\` with no raise (\`amount-fraction-baseline\`).
    public enum AmountFraction {
        public static let scale: Double = ${amountFractionScale}
        public static let raise: Double = ${amountFractionRaise}
    }

    /// The widget contract (\`--a63-widget-*\`): the card's corner radius and the
    /// rim between the tile edge and the card face.
    public enum Widget {
        /// --a63-widget-radius, which is --radius-xl while no theme sets --a63-overlay-radius.
        public static let radius: Double = ${pixels(radii.extraLarge)}

        /// --a63-widget-rim-width for a skin.
        public static func rimWidth(for skin: AtomSkin) -> Double {
            switch skin {
${skins.map(skin => `            case .${skin}: ${widgetRimWidth(skin)}`).join('\n')}
            }
        }
    }

    /// Control geometry from the shared iOS design-language block in @atom63/styles.
    ///
    /// Height is RENDERED geometry and minTouchTarget is the INTERACTION
    /// floor. They are different numbers on purpose — flooring rendered height
    /// with the touch target collapses the whole ramp to a single 44pt rung.
    public enum Control {
        public enum Height {
${sizes.map(size => `            public static let ${size}: Double = ${controlHeights[size]}`).join('\n')}
        }

        public enum PaddingInline {
${sizes.map(size => `            public static let ${size}: Double = ${controlPadding[size]}`).join('\n')}
        }

        /// Rendered floor. Never raised to the touch target.
        public static let minSize: Double = ${controlMinSize}
        /// Interaction floor (Apple HIG).
        public static let minTouchTarget: Double = ${controlMinTarget}
        public static let pressScale: Double = ${controlPressScale}
        public static let disabledOpacity: Double = ${actionDisabledOpacity}
    }
}
`

/*
 * The display roles go after AtomTokens: they need Font.Weight and Font.TextStyle,
 * which AtomTokens.Color would shadow inside it.
 */
const displayRoleFile = `
/// A display text role (\`--a63-type-display*\`): balances, prices and hero numbers,
/// above Apple's text styles. The size is the web role's, in points at the default
/// Dynamic Type size; it scales with \`textStyle\`.
public enum AtomDisplayRole: String, CaseIterable, Sendable {
${displayRoleRows.map(row => `    /// --a63-type-${row.role}-*\n    case ${row.case}`).join('\n')}

    /// --a63-type-<role>-font-size at the default Dynamic Type size.
    public var size: Double {
        switch self {
${displayRoleRows.map(row => `        case .${row.case}: ${row.size}`).join('\n')}
        }
    }

    /// --a63-type-<role>-font-weight.
    public var weight: Font.Weight {
        switch self {
${displayRoleRows.map(row => `        case .${row.case}: .${row.weight}`).join('\n')}
        }
    }

    /// --a63-type-<role>-font-weight-strong, the emphasized weight.
    public var strongWeight: Font.Weight {
        switch self {
${displayRoleRows.map(row => `        case .${row.case}: .${row.strongWeight}`).join('\n')}
        }
    }

    /// The text style whose Dynamic Type scaling the role follows.
    public var textStyle: Font.TextStyle {
        switch self {
${displayRoleRows.map(row => `        case .${row.case}: .${row.textStyle}`).join('\n')}
        }
    }
}
`

/* The AtomThemeColors fields, each one of the colors above. */
const themeColorFields = [
  'surfacePage',
  'surfacePanel',
  'surfaceMuted',
  'surfaceControl',
  'textPrimary',
  'textSecondary',
  'textDanger',
  'borderSubtle',
  'borderControl',
  'borderInput',
  'actionPrimary',
  'actionPrimaryPressed',
  'actionPrimaryForeground',
  'actionNeutral',
  'actionNeutralForeground',
  'actionDanger',
  'actionDangerForeground',
  'actionDisabledBackground',
  'actionDisabledForeground',
  'actionDisabledBorder',
  'statusInfo',
  'statusSuccess',
  'statusWarning',
  'statusDanger',
  'selectionTrackOff',
  'selectionThumb',
  'skeletonHighlight',
  'widgetBackground',
  'widgetForeground',
  'widgetBorder',
  'widgetRim',
  'brand50',
  'brand100',
  'brand500',
  'brand700',
  'brand800',
]

const swiftString = text => JSON.stringify(text)
const swiftComponents = ({ r, g, b, a }) =>
  `AtomColorComponents(red: ${r}, green: ${g}, blue: ${b}, opacity: ${a})`
const selectors = { 'skin-mode': '.skinMode', mode: '.mode', brand: '.brand', surface: '.surface' }

const reachable = [...graph.reachable(themeColorFields.map(field => colors[field]))].sort()
const variableLines = reachable
  .filter(token => !computedValues.tokens[token])
  .map(token => {
    const { collection, variable } = graph.byToken.get(token)
    const key = selectionKey(collection.name)
    const modes = key ? collection.modes : [graph.modeFor(collection, {})]
    const values = modes.map(mode => {
      const entry = variable.values[mode]
      const value = entry.alias
        ? `.alias(${swiftString(entry.alias)})`
        : entry.composed
          ? `.composed(${swiftString(entry.composed.alias)}, opacity: ${entry.composed.opacity})`
          : `.color(${swiftComponents(entry.value)})`
      return `${swiftString(key ? mode : '')}: ${value}`
    })
    return `        ${swiftString(token)}: Variable(selector: ${key ? selectors[key] : '.fixed'}, values: [${values.join(', ')}]),`
  })
const computedLines = reachable
  .filter(token => computedValues.tokens[token])
  .map(token => {
    const { variesOn, values } = computedValues.tokens[token]
    const rows = Object.entries(values)
      .map(([combination, { r, g, b, a }]) => `${combination} ${r} ${g} ${b} ${a}`)
      .join('\n')
    return `        ${swiftString(token)}: Computed(\n            variesOn: ${JSON.stringify(variesOn)},\n            rows: """\n${rows}\n"""\n        ),`
  })

const graphFile = `// Generated by Scripts/generate-swift-tokens.mjs.
// Source: the @atom63/styles Figma sync model and computed values. Do not edit manually.

/// A web theme: the product skin that remaps contracts and semantic colors.
public enum AtomSkin: String, CaseIterable, Sendable {
${skins.map(skin => `    case ${skin}`).join('\n')}
}

/// A brand ramp, as \`data-a63-brand\` on the web.
public enum AtomBrand: String, CaseIterable, Sendable {
${brands.map(brand => `    case ${brand}`).join('\n')}
}

/// A neutral surface palette, as \`data-a63-surface\` on the web.
public enum AtomSurface: String, CaseIterable, Sendable {
${surfaces.map(surface => `    case ${surface}`).join('\n')}
}

extension AtomThemeColors {
    /// The colors the web renders for a skin, brand and surface, in light and dark mode.
    public init(skin: AtomSkin, brand: AtomBrand, surface: AtomSurface) {
        func color(_ token: String) -> AtomDynamicColor {
            AtomTokenGraph.dynamicColor(token, skin: skin, brand: brand, surface: surface)
        }
        self.init(
${themeColorFields.map((field, index) => `            ${field}: color(${swiftString(colors[field])})${index < themeColorFields.length - 1 ? ',' : ''}`).join('\n')}
        )
    }
}

/// The Figma variable graph the iOS colors can reach, and the browser-resolved
/// values of the computed variables in it (those that vary on more axes than one
/// collection holds). Resolution follows Scripts/lib/theme-graph.mjs.
enum AtomTokenGraph {
    static let variables: [String: Variable] = [
${variableLines.join('\n')}
    ]

    static let computed: [String: Computed] = [
${computedLines.join('\n')}
    ]
}
`

/*
 * Expected colors for a sample of selections, from the same resolver: every skin
 * with every brand on n1, and every skin with every surface on b1. The Swift test
 * checks its port against these; packages/styles checks the resolver against
 * Chromium for every selection.
 */
const sampleSelections = [
  ...skins.flatMap(skin => brands.map(brand => ({ skin, brand, surface: 'n1' }))),
  ...skins.flatMap(skin =>
    surfaces.filter(surface => surface !== 'n1').map(surface => ({ skin, brand: 'b1', surface }))
  ),
]
const fixtureRows = sampleSelections.flatMap(selection =>
  themeColorFields.flatMap(field =>
    ['light', 'dark'].map(mode => {
      const { r, g, b, a } = graph.resolve(colors[field], { ...selection, mode })
      return `${selection.skin} ${selection.brand} ${selection.surface} ${mode} ${field} ${r} ${g} ${b} ${a}`
    })
  )
)
const fixtureFile = `// Generated by Scripts/generate-swift-tokens.mjs. Do not edit manually.

/// Expected AtomThemeColors for sample selections, resolved by
/// Scripts/lib/theme-graph.mjs: \`skin brand surface mode field r g b a\`.
enum AtomThemeFixture {
    static let rows = """
${fixtureRows.join('\n')}
"""
}
`

const outputs = [
  [outputPath, generated + displayRoleFile],
  [graphOutputPath, graphFile],
  [fixtureOutputPath, fixtureFile],
]
if (process.argv.includes('--check')) {
  for (const [path, content] of outputs) {
    const current = await readFile(path, 'utf8').catch(() => '')
    if (current !== content) {
      console.error('Swift tokens are stale. Run: pnpm --filter @atom63/ui-ios generate:swift')
      process.exitCode = 1
      break
    }
  }
} else {
  await mkdir(dirname(outputPath), { recursive: true })
  for (const [path, content] of outputs) await writeFile(path, content)
}
