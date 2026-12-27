/**
 * The single-source gate: every design value comes from packages/design (ADR 0010). See
 * lib/single-source.mjs for the seven rules (`token-definition`, `hand-written-stylesheet`,
 * `effect-literal`, `weight-literal`, `motion-literal`, and `utility-look` and `inline-look`: a look a component
 * module writes as Tailwind utilities or as a literal in an inline style, so no renderer but the
 * web can draw it).
 *
 * What the gate does not repeat: `pnpm check:generated` proves every generated file (token copies,
 * contracts, recipe stylesheets, theme registry, cells) matches its source and that no copy is
 * left without one; `pnpm check:craft` holds raw colours, lengths, radii, shadows, z-indexes and
 * Tailwind motion classes in the component sources.
 *
 * There is no baseline: every value moved into packages/design by 2026-12-22, and a new finding is
 * fixed, not recorded.
 *
 * Usage: node scripts/design-system/check-single-source.mjs
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { stylesSrcDir, tokenSourceKeys } from '../../packages/design/scripts/token-sources.mjs'
import {
  effectLiterals,
  hasOwnRules,
  inlineLooks,
  isGeneratedText,
  motionLiterals,
  recipeWeightLiterals,
  tokenDefinitions,
  utilityLooks,
  weightLiterals,
} from './lib/single-source.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

/** The packages whose components draw the system: their looks and motion belong in the source. */
const componentPackages = [
  'agent',
  'brand',
  'inform',
  'mdx',
  'templates',
  'ui-react',
  'widgets',
  'desktop',
].map(name => `packages/${name}/src/`)
/**
 * Packages that compose the system rather than draw it: the page templates and blocks people copy
 * into an app (`atom63 copy`). Like an app, they lay out components with the Tailwind theme's
 * utilities, which resolve to tokens; their looks are the components' own. So `utility-look` and
 * `inline-look` skip them, and their stylesheets and motion are still checked.
 */
const composingPackages = ['templates'].map(name => `packages/${name}/src/`)
/** Every stylesheet that can define a token: the component packages, @atom63/styles, the docs. */
const tokenRoots = [...componentPackages, `${stylesSrcDir}/`, 'apps/docs/src/']

const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)
  .filter(file => existsSync(path.join(root, file)))

// Tests and Storybook code: stories, and the review scaffolding they share (`story-*.tsx`: the
// theme and contract probe frames around a story), which no package entry ships.
const isTest = file =>
  /\.(test|stories|spec)\.[cm]?[jt]sx?$/.test(file) ||
  /(^|\/)story-[\w-]+\.tsx$/.test(file) ||
  /\.d\.[cm]?ts$/.test(file) ||
  /(^|\/)(test|tests|__tests__|recipe-cells)\//.test(file)

// The published copies of the token sources are the sources, byte for byte (`check:generated`).
const tokenCopies = new Set(tokenSourceKeys().map(([key]) => `${stylesSrcDir}/${key}`))

const read = file => readFileSync(path.join(root, file), 'utf8')
const under = (file, roots) => roots.some(prefix => file.startsWith(prefix))

const violations = []
for (const file of tracked) {
  if (/^packages\/design\/components\/[^/]+\/recipe\.json$/.test(file)) {
    for (const found of recipeWeightLiterals(read(file))) violations.push({ file, ...found })
    continue
  }
  if (isTest(file) || tokenCopies.has(file)) continue
  const css = file.endsWith('.css')
  const ts = /\.(ts|tsx)$/.test(file)
  if (!css && !ts) continue
  const inComponents = under(file, componentPackages)
  if (!inComponents && !(css && under(file, tokenRoots))) continue
  const text = read(file)
  if (isGeneratedText(text)) continue
  if (css) {
    for (const found of tokenDefinitions(text)) violations.push({ file, ...found })
    if (inComponents)
      for (const found of [...effectLiterals(text), ...weightLiterals(text)])
        violations.push({ file, ...found })
    const recipeBacked = existsSync(path.join(root, file.replace(/\.css$/, '.binding.json')))
    if (inComponents && !file.endsWith('.native.css') && !recipeBacked && hasOwnRules(text))
      violations.push({ file, rule: 'hand-written-stylesheet', match: 'stylesheet', line: 1 })
  } else if (inComponents) {
    for (const found of motionLiterals(text)) violations.push({ file, ...found })
    if (!under(file, composingPackages)) {
      for (const found of utilityLooks(text)) violations.push({ file, ...found })
      for (const found of inlineLooks(text)) violations.push({ file, ...found })
    }
  }
}

const HINTS = {
  'token-definition':
    'give the token its value in packages/design/tokens, or point it at a token with var(--a63-…)',
  'hand-written-stylesheet':
    'write the look as packages/design/components/<name>/recipe.json with a <name>.binding.json and <name>.native.css (`pnpm ds:new` scaffolds them), then `pnpm generate:design`',
  'effect-literal':
    'read the filter from a token (--a63-scrim-backdrop, --a63-glass-backdrop, --a63-on-media-shadow, the --blur-* scale); a missing value goes into packages/design/tokens',
  'weight-literal':
    'read --font-weight-normal, -medium, -semibold or -bold, so the text keeps its weight in every app font; a rule that sets --font-family-mono or --font-family-serif itself may fix its weight',
  'utility-look':
    "draw the look from the component's recipe (a part rule in packages/design/components/<name>/recipe.json, or the class of a component that already draws it) instead of Tailwind utilities in the component; layout keywords (flex, w-full, inset-0) are fine",
  'inline-look':
    'move the value into the recipe; keep `style` for values read at run time (a measured size, a prop published as a custom property)',
  'motion-literal':
    'read MOTION_SPRING, MOTION_TRANSITION, MOTION_DURATION_MS or MOTION_EASE from @atom63/styles/motion; a missing value goes into packages/design/tokens/motion',
}

if (violations.length > 0) {
  process.stderr.write('Design values written outside packages/design (ADR 0010):\n')
  for (const { file, line, rule, match } of violations)
    process.stderr.write(`  ${file}:${line}  ${rule}  ${match}\n`)
  process.stderr.write('\nFix:\n')
  for (const rule of new Set(violations.map(violation => violation.rule)))
    process.stderr.write(`  ${rule}: ${HINTS[rule]}\n`)
  process.exit(1)
}
process.stdout.write('Single-source check passed.\n')
