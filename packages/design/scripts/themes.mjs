/**
 * The theme registry: one folder per theme under packages/design/tokens/themes. The folder name is
 * the theme's id; `theme.json` names it, `theme.resolver.json` holds its values and
 * `theme.native.css` what DTCG cannot type. Every list of themes elsewhere (the stylesheet index,
 * the package exports, the personalization axis, the Figma plugin's sources) is generated from
 * these folders, so a new theme needs only its own folder.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import Ajv2020 from 'ajv/dist/2020.js'

import { orderSourceKeys, themeCopyName } from './token-sources.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const root = path.resolve(designDir, '../..')

export const themesDir = 'packages/design/tokens/themes'
const ID = /^[a-z][a-z0-9-]*$/
const FILES = new Set(['theme.json', 'theme.resolver.json', 'theme.native.css'])
export const leversFile = 'packages/design/policies/theme-levers.json'

/** The levers a theme may turn (policies/theme-levers.json), each with its compiled patterns. */
export function readLevers(file = path.join(root, leversFile)) {
  const schema = JSON.parse(
    readFileSync(path.join(designDir, 'schema/theme-levers.schema.json'), 'utf8')
  )
  const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema)
  const source = JSON.parse(readFileSync(file, 'utf8'))
  if (!validate(source))
    throw new Error(
      `${leversFile}: ${(validate.errors ?? []).map(e => `${e.instancePath} ${e.message}`).join('; ')}`
    )
  const { levers } = source
  return levers.map(lever => ({ ...lever, patterns: lever.match.map(m => new RegExp(m)) }))
}

/** The lever a token belongs to: the first whose pattern matches its name, or undefined. */
export const leverOf = (levers, token) =>
  levers.find(lever => lever.patterns.some(pattern => pattern.test(token)))?.id

/**
 * Every custom property a theme folder sets: the DTCG tokens in its resolver's sets (as
 * `--a63-control-gloss`) and the properties its theme.native.css declares.
 */
export function themeTokens(folder) {
  const resolver = JSON.parse(readFileSync(path.join(folder, 'theme.resolver.json'), 'utf8'))
  const names = new Set(Object.values(resolver.sets ?? {}).flatMap(set => [...setTokens(set)]))
  const native = path.join(folder, 'theme.native.css')
  if (existsSync(native))
    for (const [, name] of readFileSync(native, 'utf8').matchAll(/(--[a-z0-9-]+)\s*:/g))
      names.add(name)
  return [...names].sort()
}

/** The custom properties one set of a resolver gives a value. */
function setTokens(set) {
  const names = new Set()
  const walk = (node, at) => {
    if (Array.isArray(node)) for (const item of node) walk(item, at)
    else if (node && typeof node === 'object') {
      if ('$value' in node) names.add(`--${at.join('-')}`)
      else
        for (const [key, value] of Object.entries(node))
          if (!key.startsWith('$')) walk(value, [...at, key])
    }
  }
  walk(set?.sources, [])
  return names
}

/**
 * The tokens a theme sets for itself and again for both of its modes. One of the modes is always
 * on, so the first value never applies: someone will edit it and see nothing change.
 */
export function deadBaseTokens(resolver) {
  const { base, light, dark } = resolver.$extensions?.['io.atom63.css']?.rescope ?? {}
  if (!base || !light || !dark) return []
  const [lightTokens, darkTokens] = [light, dark].map(name => setTokens(resolver.sets[name]))
  return [...setTokens(resolver.sets[base])]
    .filter(token => lightTokens.has(token) && darkTokens.has(token))
    .sort()
}

/**
 * The problems with a theme's signature: a token no lever names, a lever its tokens turn that
 * `levers` does not describe, one it describes that none of its tokens turn, or a defining lever
 * that is not one of its levers.
 */
export function signatureProblems(where, meta, tokens, levers) {
  const problems = []
  const turned = new Map()
  for (const token of tokens) {
    const lever = leverOf(levers, token)
    if (!lever) {
      problems.push(
        `${where}: ${token} falls under no lever in ${leversFile}; name the dimension it changes there`
      )
      continue
    }
    turned.set(lever, [...(turned.get(lever) ?? []), token])
  }
  const known = new Set(levers.map(lever => lever.id))
  for (const lever of Object.keys(meta.levers)) {
    if (!known.has(lever))
      problems.push(`${where}/theme.json: "${lever}" is not a lever in ${leversFile}`)
    else if (!turned.has(lever))
      problems.push(
        `${where}/theme.json: describes the ${lever} lever, but none of its tokens turn it`
      )
  }
  for (const [lever, names] of turned)
    if (!(lever in meta.levers))
      problems.push(
        `${where}/theme.json: its tokens turn the ${lever} lever (${names.join(', ')}); say how in \`levers\``
      )
  for (const lever of meta.defining)
    if (!(lever in meta.levers))
      problems.push(`${where}/theme.json: defining lever "${lever}" is not one of its levers`)
  return { problems, turned }
}

/**
 * Every theme, the default first and the rest by id, with the problems that keep a folder from
 * being one: a bad id, a stray file, no resolver or a `theme.json` that fails its schema.
 */
export function readThemes(dir = path.join(root, themesDir)) {
  const schema = JSON.parse(readFileSync(path.join(designDir, 'schema/theme.schema.json'), 'utf8'))
  const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema)
  const levers = readLevers()
  const problems = []
  const themes = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const where = `${path.relative(root, dir)}/${entry.name}`
    if (!entry.isDirectory()) {
      problems.push(`${where}: a theme is a folder (${where}/theme.json and its values)`)
      continue
    }
    if (!ID.test(entry.name)) problems.push(`${where}: a theme id is lowercase kebab-case`)
    const files = readdirSync(path.join(dir, entry.name))
    for (const file of files)
      if (!FILES.has(file))
        problems.push(`${where}/${file}: a theme folder holds only ${[...FILES].join(', ')}`)
    if (!files.includes('theme.resolver.json'))
      problems.push(`${where}: no theme.resolver.json (the theme's values)`)
    if (!files.includes('theme.json')) {
      problems.push(`${where}: no theme.json (its name, summary and mode split)`)
      continue
    }
    const meta = JSON.parse(readFileSync(path.join(dir, entry.name, 'theme.json'), 'utf8'))
    if (!validate(meta)) {
      for (const error of validate.errors ?? [])
        problems.push(`${where}/theme.json${error.instancePath}: ${error.message}`)
      continue
    }
    const signature = files.includes('theme.resolver.json')
      ? signatureProblems(where, meta, themeTokens(path.join(dir, entry.name)), levers)
      : { problems: [], turned: new Map() }
    problems.push(...signature.problems)
    if (files.includes('theme.resolver.json')) {
      const file = path.join(dir, entry.name, 'theme.resolver.json')
      for (const token of deadBaseTokens(JSON.parse(readFileSync(file, 'utf8'))))
        problems.push(
          `${where}/theme.resolver.json: ${token} is set for the theme and again for both modes, so the first value never applies; remove it`
        )
    }
    themes.push({
      id: entry.name,
      name: meta.name,
      summary: meta.summary,
      default: meta.default === true,
      modeSplit: meta.modeSplit,
      defining: meta.defining,
      levers: Object.entries(meta.levers).map(([lever, note]) => ({
        lever,
        note,
        tokens: signature.turned.get(lever)?.length ?? 0,
      })),
      native: files.includes('theme.native.css'),
    })
  }
  const defaults = themes.filter(theme => theme.default)
  if (defaults.length !== 1)
    problems.push(
      `${path.relative(root, dir)}: exactly one theme.json sets "default": true (${defaults.map(theme => theme.id).join(', ') || 'none does'})`
    )
  themes.sort((a, b) => Number(b.default) - Number(a.default) || a.id.localeCompare(b.id))
  return { themes, levers, problems }
}

const generatedBy = `Generated by \`pnpm generate:design\` from the theme folders in ${themesDir}.`

/** @atom63/styles `./themes`: every theme's stylesheet. */
export const renderThemeIndex = themes =>
  `/* ${generatedBy} Do not edit; add a theme folder instead. */
${themes.map(theme => `@import './${theme.id}.css';`).join('\n')}
`

/** @atom63/styles package.json with one `./themes/<id>` export per theme, after `./themes`. */
export function renderStylesPackage(text, themes) {
  const pkg = JSON.parse(text)
  const exports = {}
  for (const [key, value] of Object.entries(pkg.exports)) {
    if (/^\.\/themes\/[^/*]+$/.test(key)) continue
    exports[key] = value
    if (key === './themes')
      for (const theme of [...themes].sort((a, b) => a.id.localeCompare(b.id)))
        exports[`./themes/${theme.id}`] = `./src/themes/${theme.id}.css`
  }
  if (!('./themes' in exports))
    throw new Error('packages/styles/package.json has no ./themes export')
  return `${JSON.stringify({ ...pkg, exports }, null, 2)}\n`
}

/** @atom63/ui-foundation's registry: the theme axis values and the labels a picker shows. */
export const renderThemeModule = (themes, levers) => `// ${generatedBy}
// Edit a folder's theme.json, not this file; \`pnpm check:generated\` fails when they differ.

/**
 * The levers a theme may turn (packages/design/policies/theme-levers.json): the dimensions of a
 * theme's look, in the order a token is matched against them.
 */
export const themeLevers = ${JSON.stringify(
  levers.map(({ id, name, description }) => ({ id, name, description })),
  null,
  2
)} as const

/**
 * Every theme, the default first: its id (the value of \`data-a63-theme\`), name and character,
 * and its signature: how it turns each lever it touches, the most telling first, with how many of
 * its tokens fall under it, and the one or two levers that make it recognisable (\`defining\`).
 */
export const themeRegistry = ${JSON.stringify(
  themes.map(({ id, name, summary, default: isDefault, modeSplit, defining, levers: turned }) => ({
    id,
    name,
    summary,
    default: isDefault,
    modeSplit,
    defining,
    levers: turned,
  })),
  null,
  2
)} as const

/** The theme ids, the default first. */
export const themeIds = [${themes.map(theme => `'${theme.id}'`).join(', ')}] as const

/** The theme a scope gets when it names none. */
export const defaultThemeId = '${themes.find(theme => theme.default)?.id ?? ''}'
`

/**
 * The Figma plugin's bundled sources: every DTCG file the CSS build reads, in the build order
 * (tokens, contracts, themes), keyed by its key (token-sources.mjs) and imported from where it is
 * written. `sources` is `[key, path from the repository root]` pairs.
 */
export function renderFigmaSources(sources) {
  const fromOf = new Map(sources)
  const entries = orderSourceKeys([...fromOf.keys()]).map(key => [key, fromOf.get(key)])
  return `// ${generatedBy.replace('the theme folders in', 'the token sources in').replace(themesDir, 'packages/design/tokens')}
// Do not edit; \`pnpm check:generated\` fails when this file differs from the sources.

/**
 * Every DTCG source the CSS build reads, in the build order, read from where it is written
 * (packages/design/tokens; the keys are the paths @atom63/styles serves them at under src),
 * bundled at build time so the script needs no network. A test checks this list against the
 * files on disk.
 */
${entries
  .map(([, from], index) => `import s${index} from '../../../${from}' with { type: 'json' }`)
  .join('\n')}

export const sources = [
${entries.map(([key], index) => `  ['${key}', s${index}],`).join('\n')}
]
`
}
