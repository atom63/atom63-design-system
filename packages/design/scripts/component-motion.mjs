/**
 * Component motion (motion/component-motion.json): the springs and tweens components run in
 * JavaScript. Each component's entries are printed as a TypeScript module of their own, with every
 * token reference resolved from the DTCG sources, so no component writes a motion number. One module
 * per component keeps each component's motion in that component's chunk: a shared module would
 * become a chunk every animating component imports, and carry every other component's motion.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const componentMotionSource = 'motion/component-motion.json'

/** The folder each package's modules are written to, from the repository root. */
export const componentMotionDirs = {
  'ui-react': 'packages/ui-react/src/lib/component-motion',
  mdx: 'packages/mdx/src/lib/component-motion',
  widgets: 'packages/widgets/src/runtime/component-motion',
}

/** The packages whose own code reads a curve by name (lib/motion's ease, image-compare's CSS reset). */
const curvesPackages = ['ui-react', 'mdx']

/**
 * Every module the source generates: `<component>.generated.ts` in its package's folder, and
 * `curves.generated.ts` beside them where the package reads a curve by name, as `{ output, render(data) }`.
 */
export function componentMotionTargets() {
  const data = JSON.parse(readFileSync(path.join(designDir, componentMotionSource), 'utf8'))
  const targets = curvesPackages.map(pkg => ({
    output: `${componentMotionDirs[pkg]}/curves.generated.ts`,
    render: renderMotionCurves,
  }))
  for (const [component, { package: pkg }] of Object.entries(data.components))
    targets.push({
      output: `${componentMotionDirs[pkg]}/${component}.generated.ts`,
      render: source => renderComponentMotion(source, component),
    })
  return targets
}

const readTokens = file => JSON.parse(readFileSync(path.join(designDir, 'tokens', file), 'utf8'))

const merge = (into, from) => {
  for (const [key, value] of Object.entries(from)) {
    if (key.startsWith('$')) continue
    if (value && typeof value === 'object' && !('$value' in value)) {
      into[key] ??= {}
      merge(into[key], value)
    } else into[key] = value
  }
  return into
}

let tree = null
/** The motion tokens: the primitives, the foundation and the motion contract, in one tree. */
function motionTokens() {
  if (tree) return tree
  tree = {}
  merge(tree, readTokens('foundation/primitives.tokens.json'))
  merge(tree, readTokens('foundation/motion.tokens.json'))
  // The root set only: a component's JS motion reads prefers-reduced-motion itself, so the
  // reduced-motion set (every duration zero) must not stand in for the values.
  for (const source of readTokens('motion.resolver.json').sets['01-root'].sources)
    merge(tree, source)
  return tree
}

/** A motion token's value by its DTCG path, aliases followed. */
export function resolveMotionToken(tokenPath, seen = new Set()) {
  if (seen.has(tokenPath)) throw new Error(`circular motion token ${tokenPath}`)
  seen.add(tokenPath)
  const token = tokenPath.split('.').reduce((node, key) => node?.[key], motionTokens())
  if (!token || !('$value' in token)) throw new Error(`no motion token ${tokenPath}`)
  const value = token.$value
  const alias = typeof value === 'string' && /^\{([^}]+)\}$/.exec(value)
  if (alias) return resolveMotionToken(alias[1], seen)
  if (token.$type === 'duration') {
    const { value: amount, unit } = value
    return { type: 'duration', seconds: unit === 's' ? amount : amount / 1000 }
  }
  if (token.$type === 'cubicBezier') return { type: 'curve', points: value }
  throw new Error(`motion token ${tokenPath} is a ${token.$type}, not a duration or curve`)
}

const pascalWords = name => name.split('-').map(word => word.toUpperCase())
/** `media-lightbox` → `MEDIA_LIGHTBOX_MOTION`. */
export const exportName = component => `${pascalWords(component).join('_')}_MOTION`

const round = number => Number(number.toFixed(6))

/** One motion entry as the object Motion takes. */
export function motionValue(entry, data, siblings, at) {
  if (entry.spring) {
    const { extends: base, ...own } = entry.spring
    let inherited = {}
    if (base) {
      const parent = siblings[base]
      if (!parent?.spring) throw new Error(`${at}: extends ${base}, which is not a spring here`)
      inherited = motionValue(parent, data, siblings, `${at} → ${base}`)
    }
    return { ...inherited, type: 'spring', ...own }
  }
  const { duration, delay, ease } = entry.tween
  const value = {}
  if (delay !== undefined) value.delay = delay
  if (typeof duration === 'number') value.duration = duration
  else {
    const resolved = resolveMotionToken(duration.token)
    if (resolved.type !== 'duration') throw new Error(`${at}: ${duration.token} is not a duration`)
    value.duration = round(resolved.seconds)
  }
  if (ease?.curve) {
    const curve = data.curves[ease.curve]
    if (!curve) throw new Error(`${at}: no curve ${ease.curve}`)
    value.ease = curve.points
  } else if (ease?.token) {
    const resolved = resolveMotionToken(ease.token)
    if (resolved.type !== 'curve') throw new Error(`${at}: ${ease.token} is not a curve`)
    value.ease = resolved.points
  } else if (ease?.keyword) value.ease = ease.keyword
  return value
}

const print = value =>
  Array.isArray(value)
    ? `[${value.join(', ')}]`
    : typeof value === 'string'
      ? `'${value}'`
      : String(value)

const printObject = (value, indent) =>
  `{\n${Object.entries(value)
    .map(([key, item]) => `${indent}  ${key}: ${print(item)},`)
    .join('\n')}\n${indent}}`

/** Problems the schema cannot see: unknown curves and tokens, a spring extending a non-spring. */
export function componentMotionProblems(data) {
  const problems = []
  for (const [component, { motion }] of Object.entries(data.components))
    for (const [key, entry] of Object.entries(motion)) {
      try {
        motionValue(entry, data, motion, `${componentMotionSource} ${component}.${key}`)
      } catch (error) {
        problems.push(error.message)
      }
    }
  return problems
}

const header = `/*
 * GENERATED by \`pnpm generate:design\` from packages/design/${componentMotionSource}.
 * Never edit this file; change the source. \`pnpm check:generated\` fails when it differs.
 * Why each value is what it is lives beside it in the source, not here: this module ships in
 * the bundle, so it carries values only.
 */`

/** The curves module: the curves no motion token names. */
export function renderMotionCurves(data) {
  const curves = Object.entries(data.curves)
    .map(([name, { points }]) => `  ${name}: ${print(points)},`)
    .join('\n')
  return `${header}

/** Curves no motion token names, as cubic-bezier points: Motion's ease takes them as they are, CSS as cubic-bezier(x1, y1, x2, y2). */
export const MOTION_CURVES = {
${curves}
} as const
`
}

/** One component's module. */
export function renderComponentMotion(data, component) {
  const { motion } = data.components[component]
  const entries = Object.entries(motion)
    .map(
      ([key, entry]) =>
        `  ${key}: ${printObject(motionValue(entry, data, motion, `${component}.${key}`), '  ')},`
    )
    .join('\n')
  return `${header}

export const ${exportName(component)} = {
${entries}
} as const
`
}
