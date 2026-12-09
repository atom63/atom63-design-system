/**
 * Builds token CSS from DTCG source files (Design Tokens Format Module 2025.10).
 *
 * Each `src/{tokens,contracts,themes}/**\/<name>.tokens.json` produces the sibling `<name>.css`: one
 * `:root` custom property per token, named by joining the token's group path
 * with `-` (`spacing` > `1` becomes `--spacing-1`). The JSON is the source of
 * truth; the CSS is generated and must not be edited by hand.
 *
 * Supported types: color (srgb, oklch), dimension, duration, cubicBezier, number,
 * fontFamily. A value may instead be a DTCG alias such as `{duration.150}`, which
 * becomes `var(--duration-150)`; aliases may point into any source file, and an
 * alias to a token that does not exist fails the build.
 *
 * A `<name>.resolver.json` (DTCG Resolver Module 2025.10) with one modifier whose
 * contexts hold inline token groups produces `<name>.css` with one rule per
 * context, `[data-a63-<axis>='<context>']`. The default context also applies at
 * `:root`. The attribute comes from `$extensions["io.atom63.css"].attribute`.
 *
 * A resolver may also list `sets` in its `resolutionOrder`: token groups that
 * apply unconditionally, emitted before the modifier's contexts under the
 * selector in the set's `$extensions["io.atom63.css"].selector`, wrapped in its
 * `atRule` (for example `@media (pointer: coarse)`) when it has one; a resolver
 * may consist of sets only, one per CSS scope. A context with
 * no sources emits no rule, so a modifier can hold overrides for a few contexts
 * only. `$extensions["io.atom63.css"].selectors` on the resolver may name the
 * selector of any context, replacing the attribute selector (the mode axis
 * also answers to `.light` / `.dark` classes). A token's `$description` is kept as a comment above its declaration.
 *
 * A set with no sources may name a token in `$extensions["io.atom63.css"].rederive`
 * (`"{a63.space.unit}"`): it then declares again, under its selector, every
 * plain-`:root` token that reads that token directly or through other `:root`
 * tokens, with the same expression, so a scope that changes it recomputes them.
 *
 * A token whose value is computed in CSS keeps a plain DTCG `$value` (its main
 * input, usually an alias, which is what other readers see) and puts
 * the CSS expression in `$extensions["io.atom63.derive"]`. `{token.path}`
 * placeholders in the expression become `var(--token-path)`, and each must name
 * an existing token. Example: the auto brand ramp,
 * `"var(--color-auto-50, {color.brand.blue.50})"` over `$value` `"{color.brand.blue.50}"`.
 *
 * `$extensions["io.atom63.css"].carry` (`{ group, suffix, selector? }`) carries the plain
 * value of every token in `group` whose derive expression reads `{$value}`: each rule
 * of the file declares `--<name>-<suffix>: <plain value>` instead of the derived
 * value, and a rule on `selector`, after the others, declares `--<name>` once as the
 * expression over `var(--<name>-<suffix>)`. A scope that changes the plain value (a
 * window size) and one that changes an input of the expression (a type scale) then
 * each recompute the token from the nearest of both, at any depth. A file with no
 * `selector` only declares the carriers, for a carry rule another file emits.
 *
 * Values with no DTCG type (transforms, `env()`, composite shadows…) live in
 * hand-written `*.native.css` files. Every declaration there must be listed with a
 * reason in `src/tokens/native-values.json`, and every listed entry must still
 * exist; `--check` enforces both, so a new hand-written value needs a reviewed
 * entry. See docs/design-system/token-single-source.md.
 *
 * Usage: node scripts/build-css-from-dtcg.mjs [--check]
 */
import { readFileSync } from 'node:fs'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import prettier from 'prettier'

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tokensRoot = path.join(packageRoot, 'src/tokens')

function formatColor(value, name) {
  const { colorSpace, components, alpha = 1 } = value
  if (colorSpace === 'srgb') {
    const [r, g, b] = components.map(channel => Math.round(channel * 255))
    // `hex` is the optional fallback; if present it must describe the same color,
    // so an edit to one field cannot silently disagree with the other.
    const hex = `#${[r, g, b].map(channel => channel.toString(16).padStart(2, '0')).join('')}`
    if (value.hex && value.hex.toLowerCase() !== hex) {
      throw new Error(`${name}: hex ${value.hex} does not match components (${hex})`)
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }
  if (colorSpace === 'oklch') {
    const channels = components.join(' ')
    return alpha === 1 ? `oklch(${channels})` : `oklch(${channels} / ${alpha})`
  }
  throw new Error(`${name}: unsupported colorSpace "${colorSpace}"`)
}

// CSS generic families and system keywords stay unquoted; every other family
// name is quoted.
const GENERIC_FAMILIES = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-serif',
  'ui-sans-serif',
  'ui-monospace',
  'ui-rounded',
  'emoji',
  'math',
  'fangsong',
])

function formatFontFamily(value) {
  const families = Array.isArray(value) ? value : [value]
  return families
    .map(family => (GENERIC_FAMILIES.has(family) ? family : `'${family.replaceAll("'", "\\'")}'`))
    .join(', ')
}

const ALIAS = /^\{([^{}]+)\}$/

/** `{z-layer.window.$root}` → `z-layer-window` */
function aliasTarget(reference) {
  const segments = reference.split('.')
  if (segments.at(-1) === '$root') segments.pop()
  return segments.join('-')
}

function formatValue(type, value, name, knownNames) {
  const alias = typeof value === 'string' ? value.match(ALIAS) : null
  if (alias) {
    const target = aliasTarget(alias[1])
    if (!knownNames.has(target)) throw new Error(`${name}: alias {${alias[1]}} has no target token`)
    return `var(--${target})`
  }
  switch (type) {
    case 'color':
      return formatColor(value, name)
    case 'dimension':
    case 'duration':
      return `${value.value}${value.unit}`
    case 'cubicBezier':
      return `cubic-bezier(${value.join(', ')})`
    case 'number':
    case 'fontWeight':
      return String(value)
    case 'fontFamily':
      return formatFontFamily(value)
    case 'shadow': {
      // A DTCG shadow or list of shadows; an empty list is CSS `none`.
      const layers = Array.isArray(value) ? value : [value]
      if (layers.length === 0) return 'none'
      return layers
        .map(layer => {
          const lengths = [layer.offsetX, layer.offsetY, layer.blur, layer.spread].map(length =>
            formatValue('dimension', length, name, knownNames)
          )
          const color = formatValue('color', layer.color, name, knownNames)
          return `${layer.inset ? 'inset ' : ''}${lengths.join(' ')} ${color}`
        })
        .join(', ')
    }
    case 'strokeStyle':
      if (typeof value !== 'string')
        throw new Error(`${name}: only keyword stroke styles are supported`)
      return value
    default:
      throw new Error(`${name}: unsupported $type "${type}"`)
  }
}

/**
 * Expands an `io.atom63.derive` expression: `{a.b}` → `var(--a-b)`, and
 * `{$value}` → the token's own `$value`, so a formula over a literal does not
 * repeat it (`calc({$value} * var(--typography-scale, 1))`).
 */
function formatDerive(expression, name, knownNames, plain) {
  if (typeof expression !== 'string') {
    throw new Error(`${name}: $extensions["io.atom63.derive"] must be a CSS expression string`)
  }
  return expression.replaceAll(/\{([^{}]+)\}/g, (_, reference) => {
    if (reference === '$value') return plain
    const target = aliasTarget(reference)
    if (!knownNames.has(target))
      throw new Error(`${name}: derive {${reference}} has no target token`)
    return `var(--${target})`
  })
}

/**
 * Walks a DTCG group, inheriting `$type`, and yields
 * [cssName, $type, $value, derive, $description].
 */
function* walk(group, trail, inheritedType) {
  const type = group.$type ?? inheritedType
  for (const [key, node] of Object.entries(group)) {
    // `$root` is the group's own token: `z-layer` > `window` > `$root` is
    // `--z-layer-window`, next to `--z-layer-window-ceiling`.
    if (key.startsWith('$') && key !== '$root') continue
    const name = (key === '$root' ? trail : [...trail, key]).join('-')
    if (Object.hasOwn(node, '$value')) {
      // A token cannot also be a group: anything nested under it would be
      // dropped without a word. Nest under `$root` instead.
      const children = Object.keys(node).filter(child => !child.startsWith('$'))
      if (children.length > 0) {
        throw new Error(
          `${name}: a token cannot have children (${children.join(', ')}); move its value to $root`
        )
      }
      const tokenType = node.$type ?? type
      if (!tokenType) throw new Error(`${name}: no $type on the token or its groups`)
      yield [
        name,
        tokenType,
        node.$value,
        node.$extensions?.['io.atom63.derive'],
        node.$description,
      ]
    } else {
      yield* walk(node, [...trail, key], type)
    }
  }
}

async function findSources(directory) {
  const found = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) found.push(...(await findSources(entryPath)))
    else if (/\.(tokens|resolver)\.json$/.test(entry.name)) found.push(entryPath)
  }
  return found.sort()
}

/** Expands a source file into CSS rules: [{ selector, groups }]. */
function toRules(sourcePath, document) {
  if (sourcePath.endsWith('.tokens.json')) return [{ selector: ':root', groups: [document] }]
  if (document.version !== '2025.10')
    throw new Error(`${sourcePath}: resolver version must be 2025.10`)
  const modifiers = Object.entries(document.modifiers ?? {})
  if (modifiers.length > 1) throw new Error(`${sourcePath}: expected at most one modifier`)
  const inline = sources => {
    for (const source of sources) {
      if (Object.hasOwn(source, '$ref'))
        throw new Error(`${sourcePath}: only inline sources are supported`)
    }
    return sources
  }
  let modifierName
  let modifierRules = []
  if (modifiers.length === 1) {
    const [[name, modifier]] = modifiers
    modifierName = name
    if (!Object.hasOwn(modifier.contexts, modifier.default)) {
      throw new Error(
        `${sourcePath}: default context "${modifier.default}" of "${name}" is missing`
      )
    }
    const emit = document.$extensions?.['io.atom63.css']?.emit
    if (emit) {
      modifierRules = emitRules(sourcePath, document, name, modifier, emit, inline)
    } else {
      const attribute = document.$extensions?.['io.atom63.css']?.attribute
      if (!attribute) {
        throw new Error(`${sourcePath}: missing $extensions["io.atom63.css"].attribute`)
      }
      const selectors = document.$extensions['io.atom63.css'].selectors ?? {}
      modifierRules = Object.entries(modifier.contexts)
        .filter(([, sources]) => sources.length > 0)
        .map(([context, sources]) => {
          const scoped = `[${attribute}='${context}']`
          const selector =
            selectors[context] ?? (context === modifier.default ? `:root,\n${scoped}` : scoped)
          return { key: context, selector, groups: inline(sources) }
        })
    }
  }
  const order =
    document.resolutionOrder ?? (modifierName ? [{ $ref: `#/modifiers/${modifierName}` }] : [])
  const rules = order.flatMap(({ $ref }) => {
    if (modifierName && $ref === `#/modifiers/${modifierName}`) return modifierRules
    const setName = /^#\/sets\/(.+)$/.exec($ref ?? '')?.[1]
    const set = setName && document.sets?.[setName]
    if (!set) throw new Error(`${sourcePath}: resolutionOrder entry ${$ref} does not resolve`)
    const { selector, atRule, rederive } = set.$extensions?.['io.atom63.css'] ?? {}
    if (!selector) {
      throw new Error(`${sourcePath}: set "${setName}" needs $extensions["io.atom63.css"].selector`)
    }
    if (rederive !== undefined) {
      const seed = typeof rederive === 'string' ? rederive.match(ALIAS)?.[1] : undefined
      if (!seed || set.sources.length > 0) {
        throw new Error(
          `${sourcePath}: set "${setName}": rederive must be a single {token} alias on a set with no sources`
        )
      }
      return [{ selector, atRule, groups: [], rederive: aliasTarget(seed) }]
    }
    return [{ key: setName, selector, atRule, groups: inline(set.sources) }]
  })
  return addModeRescope(sourcePath, document, rules)
}

/**
 * `$extensions["io.atom63.css"].rescope` re-declares a mode pair of rules on more
 * scopes, so a scope that changes what they read (a nested [data-a63-brand] or
 * [data-a63-surface]) recomputes them instead of inheriting the values its
 * mode ancestor resolved. `light` and `dark` name the two rules (a context or a
 * set); `base`, optional, names the rule a token falls back to when only one
 * side declares it. Each token becomes
 * `var(--a63-if-light, <light>) var(--a63-if-dark, <dark>)`, keyed to the switch
 * the nearest mode scope sets: `switch: true` declares it on the two rules
 * (semantics), as `initial` on its own mode and empty on the other. The rule
 * goes right after the `dark` rule.
 */
function addModeRescope(sourcePath, document, rules) {
  const rescope = document.$extensions?.['io.atom63.css']?.rescope
  if (!rescope) return rules
  const find = key => {
    const rule = rules.find(candidate => candidate.key === key)
    if (!rule) throw new Error(`${sourcePath}: rescope names unknown rule "${key}"`)
    return rule
  }
  const light = find(rescope.light)
  const dark = find(rescope.dark)
  const base = rescope.base === undefined ? undefined : find(rescope.base)
  if (!rescope.selector) throw new Error(`${sourcePath}: rescope needs a selector`)
  if (rescope.switch) {
    light.raw = ['--a63-if-light: initial;', '--a63-if-dark: ;']
    dark.raw = ['--a63-if-light: ;', '--a63-if-dark: initial;']
  }
  const index = rules.indexOf(dark)
  return [
    ...rules.slice(0, index + 1),
    { selector: rescope.selector, groups: [], rescope: { light, dark, base } },
    ...rules.slice(index + 1),
  ]
}

/**
 * A modifier with `$extensions["io.atom63.css"].emit` writes its contexts to an
 * ordered list of targets instead of attribute selectors. Each target names a
 * context, a selector, an optional at-rule and which values to declare:
 * - `resolved`: every token as the context resolves it, that is the sets before
 *   the modifier in `resolutionOrder` overridden by the context;
 * - `changes`: only the tokens whose resolved value differs from the context
 *   listed before it (the first context compares with the sets alone).
 * The type scale uses both: cumulative `@media` breakpoints on `:root` and a
 * complete `[data-window-size]` rule per context, from one set of values.
 */
function emitRules(sourcePath, document, modifierName, modifier, emit, inline) {
  const order = document.resolutionOrder ?? []
  const modifierIndex = order.findIndex(({ $ref }) => $ref === `#/modifiers/${modifierName}`)
  const baseSources = order.slice(0, Math.max(modifierIndex, 0)).flatMap(({ $ref }) => {
    const set = document.sets?.[/^#\/sets\/(.+)$/.exec($ref ?? '')?.[1]]
    if (!set) throw new Error(`${sourcePath}: resolutionOrder entry ${$ref} does not resolve`)
    return inline(set.sources)
  })
  // name → a flat token node; later sources override earlier ones in place.
  const flatten = (sources, into = new Map()) => {
    for (const [name, $type, $value, derive] of tokensOf([{ groups: sources }])) {
      const node = { $type, $value }
      if (derive !== undefined) node.$extensions = { 'io.atom63.derive': derive }
      into.set(name, node)
    }
    return into
  }
  const base = flatten(baseSources)
  const contexts = Object.keys(modifier.contexts)
  const resolved = new Map(
    contexts.map(context => [context, flatten(inline(modifier.contexts[context]), new Map(base))])
  )
  return emit.map(({ context, selector, atRule, values }) => {
    const tokens = resolved.get(context)
    if (!tokens) throw new Error(`${sourcePath}: emit names unknown context "${context}"`)
    if (!selector) throw new Error(`${sourcePath}: emit target for "${context}" needs a selector`)
    let declared = tokens
    if (values === 'changes') {
      const index = contexts.indexOf(context)
      const previous = index === 0 ? base : resolved.get(contexts[index - 1])
      declared = new Map(
        [...tokens].filter(
          ([name, node]) => JSON.stringify(node) !== JSON.stringify(previous.get(name))
        )
      )
    } else if (values !== 'resolved') {
      throw new Error(`${sourcePath}: emit values must be "resolved" or "changes"`)
    }
    return { selector, atRule, groups: [Object.fromEntries(declared)] }
  })
}

function tokensOf(rules) {
  return rules.flatMap(rule => rule.groups.flatMap(group => [...walk(group, [], undefined)]))
}

/**
 * Every generated file states the layer order first, so it holds whichever file
 * (or Tailwind) a consumer loads first. The Atom63 layers come after Tailwind's:
 * Tailwind's theme layer redeclares some of these names (`--radius-sm:
 * var(--radius-sm)` in tailwind/theme.css), and above it Atom63's value would
 * lose to that self-reference. Unlayered CSS still beats every layer.
 */
const LAYER_ORDER = '@layer theme, base, components, utilities, a63.tokens, a63.themes;'

/** The cascade layer a source's declarations go in: themes above tokens and contracts. */
function cascadeLayer(sourcePath) {
  const relative = path.relative(packageRoot, sourcePath).split(path.sep).join('/')
  return relative.startsWith('src/themes/') ? 'a63.themes' : 'a63.tokens'
}

function render(sourcePath, document, rules, knownNames) {
  // POSIX separators, so the header is the same when generated on Windows.
  const relativeSource = path.relative(packageRoot, sourcePath).split(path.sep).join('/')
  const summary = document.$description ?? document.description
  const description = summary
    ? `\n *\n${summary
        .split('\n')
        .map(line => ` * ${line}`.trimEnd())
        .join('\n')}`
    : ''
  const expressions = rule =>
    new Map(
      tokensOf([rule]).map(([name, type, value, derive]) => {
        // The plain value is validated even when a derive expression replaces it.
        const plain = formatValue(type, value, name, knownNames)
        return [name, derive === undefined ? plain : formatDerive(derive, name, knownNames, plain)]
      })
    )
  const carry = document.$extensions?.['io.atom63.css']?.carry
  const carried = (name, derive) =>
    carry !== undefined &&
    (name === carry.group || name.startsWith(`${carry.group}-`)) &&
    typeof derive === 'string' &&
    derive.includes('{$value}')
  /** name → derive expression of every carried token, for the carry rule. */
  const carriedExpressions = new Map()
  const blocks = rules.map(rule => {
    if (rule.rescope) {
      const light = expressions(rule.rescope.light)
      const dark = expressions(rule.rescope.dark)
      const base = rule.rescope.base ? expressions(rule.rescope.base) : new Map()
      const names = [...new Set([...light.keys(), ...dark.keys()])]
      const declarations = names.flatMap(name => {
        const lightValue = light.get(name) ?? base.get(name)
        const darkValue = dark.get(name) ?? light.get(name) ?? base.get(name)
        // A token only the dark rule declares, with nothing to fall back to in
        // light mode, keeps its inherited value.
        if (lightValue === undefined) return []
        const css =
          lightValue === darkValue
            ? lightValue
            : `var(--a63-if-light, ${lightValue}) var(--a63-if-dark, ${darkValue})`
        return [`  --${name}: ${css};`]
      })
      const comment =
        '  /* The mode roles again, on scopes that change what they read, keyed to the nearest mode scope. */\n'
      return `${rule.selector} {\n${comment}${declarations.join('\n')}\n}\n`
    }
    const declarations = tokensOf([rule]).map(([name, type, value, derive, description]) => {
      // The plain value is validated even when a derive expression replaces it.
      const plain = formatValue(type, value, name, knownNames)
      const comment = description
        ? `  /* ${description.replaceAll('*/', '* /').split('\n').join('\n     ')} */\n`
        : ''
      if (carried(name, derive)) {
        carriedExpressions.set(
          name,
          formatDerive(derive, name, knownNames, `var(--${name}-${carry.suffix})`)
        )
        return `${comment}  --${name}-${carry.suffix}: ${plain};`
      }
      const css = derive === undefined ? plain : formatDerive(derive, name, knownNames, plain)
      return `${comment}  --${name}: ${css};`
    })
    for (const line of rule.raw ?? []) declarations.push(`  ${line}`)
    const block = `${rule.selector} {\n${declarations.join('\n')}\n}\n`
    // A set may sit inside a conditional group rule (`@media …`, `@supports …`).
    return rule.atRule ? `${rule.atRule} {\n${block}}\n` : block
  })
  const own = rules.map(rule => rule.atRule?.startsWith('@layer') ?? false)
  if (carry?.selector) {
    if (carriedExpressions.size === 0) throw new Error(`${sourcePath}: carry matches no token`)
    const declarations = [...carriedExpressions].map(([name, css]) => `  --${name}: ${css};`)
    blocks.push(`${carry.selector} {\n${declarations.join('\n')}\n}\n`)
    own.push(false)
  }
  // Token declarations sit in a cascade layer, so a consumer's unlayered
  // override wins whatever the load order. A set that names its own layer
  // (`@layer base`) stays outside it: nested, it would become a sub-layer.
  const layer = cascadeLayer(sourcePath)
  const layered = blocks.filter((_, index) => !own[index])
  const outside = blocks.filter((_, index) => own[index])
  const indent = text =>
    text
      .split('\n')
      .map(line => (line ? `  ${line}` : line))
      .join('\n')
  const body = [
    ...(layered.length > 0 ? [`@layer ${layer} {\n${indent(layered.join('\n'))}}\n`] : []),
    ...outside,
  ]
  // A split contract keeps one entry point: its generated CSS imports the
  // hand-written native part (`$extensions["io.atom63.css"].imports`), into
  // the same layer unless the native part names its own layers.
  const imports = (document.$extensions?.['io.atom63.css']?.imports ?? [])
    .map(file => {
      const native = readFileSync(path.resolve(path.dirname(sourcePath), file), 'utf8')
      return /@layer\b/.test(native.replaceAll(/\/\*[\s\S]*?\*\//g, ''))
        ? `@import '${file}';\n`
        : `@import '${file}' layer(${layer});\n`
    })
    .join('')
  return (
    `/*\n * Generated from ${relativeSource} by scripts/build-css-from-dtcg.mjs. Do not edit;\n` +
    ` * change the DTCG source and run \`pnpm --filter @atom63/styles generate:tokens\`.${description}\n */\n` +
    `${LAYER_ORDER}\n` +
    (imports ? `${imports}\n` : '') +
    body.join('\n')
  )
}

const check = process.argv.includes('--check')
const sources = []
const sourceRoots = [
  tokensRoot,
  ...['src/contracts', 'src/themes'].map(dir => path.join(packageRoot, dir)),
]
for (const sourcePath of (await Promise.all(sourceRoots.map(findSources))).flat()) {
  const document = JSON.parse(await readFile(sourcePath, 'utf8'))
  sources.push([sourcePath, document, toRules(sourcePath, document)])
}
fillRederivedRules(sources)

/**
 * Fills each `rederive` set: every token declared on plain `:root` whose value
 * reads the named token, directly or through other `:root` tokens, declared again
 * with the same expression. A custom property that reads another resolves where it
 * is declared, so without this a scope that changes the named token (density
 * changes `--a63-space-unit`) would keep the values `:root` resolved.
 */
function fillRederivedRules(sources) {
  const rootTokens = new Map()
  for (const [, , rules] of sources) {
    for (const rule of rules) {
      if (rule.selector !== ':root' || rule.atRule) continue
      for (const [name, $type, $value, derive] of tokensOf([rule])) {
        const references = [$value, derive]
          .filter(text => typeof text === 'string')
          .flatMap(text => [...text.matchAll(/\{([^{}]+)\}/g)].map(([, reference]) => reference))
          .filter(reference => reference !== '$value')
          .map(aliasTarget)
        const node = { $type, $value }
        if (derive !== undefined) node.$extensions = { 'io.atom63.derive': derive }
        rootTokens.set(name, { node, references })
      }
    }
  }
  for (const [sourcePath, , rules] of sources) {
    for (const rule of rules) {
      if (!rule.rederive) continue
      if (!rootTokens.has(rule.rederive)) {
        throw new Error(`${sourcePath}: rederive {${rule.rederive}} is not a :root token`)
      }
      const reads = new Set([rule.rederive])
      for (let grew = true; grew;) {
        grew = false
        for (const [name, { references }] of rootTokens) {
          if (!reads.has(name) && references.some(reference => reads.has(reference))) {
            reads.add(name)
            grew = true
          }
        }
      }
      reads.delete(rule.rederive)
      rule.groups = [
        Object.fromEntries(
          [...rootTokens]
            .filter(([name]) => reads.has(name))
            .map(([name, { node }]) => [name, node])
        ),
      ]
    }
  }
}
// Every token name across all sources, so aliases can point into any file, plus
// every custom property the package's hand-written CSS declares: while a layer is
// migrated, a DTCG token may alias one that is still written in CSS.
const knownNames = new Set(sources.flatMap(([, , rules]) => tokensOf(rules).map(([name]) => name)))
async function findCss(directory) {
  const found = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) found.push(...(await findCss(entryPath)))
    else if (entry.name.endsWith('.css')) found.push(entryPath)
  }
  return found
}
const generatedCss = new Set(
  sources.map(([sourcePath]) => sourcePath.replace(/\.(tokens|resolver)\.json$/, '.css'))
)
for (const file of await findCss(path.join(packageRoot, 'src'))) {
  if (generatedCss.has(file)) continue
  const css = (await readFile(file, 'utf8')).replaceAll(/\/\*[\s\S]*?\*\//g, '')
  for (const [, name] of css.matchAll(/--([\w-]+)\s*:/g)) knownNames.add(name)
}

const stale = []
for (const [sourcePath, document, rules] of sources) {
  const cssPath = sourcePath.replace(/\.(tokens|resolver)\.json$/, '.css')
  // Format with the repository config, like the other generators, so the output
  // passes format:check and --check compares like with like.
  const options = (await prettier.resolveConfig(cssPath)) ?? {}
  const css = await prettier.format(render(sourcePath, document, rules, knownNames), {
    ...options,
    filepath: cssPath,
  })
  if (check) {
    const current = await readFile(cssPath, 'utf8').catch(() => '')
    if (current !== css) stale.push(path.relative(packageRoot, cssPath))
  } else {
    await writeFile(cssPath, css)
  }
}

// CSS-native values: every declaration in a *.native.css file is listed with a reason.
const srcRoot = path.join(packageRoot, 'src')
async function findNative(directory) {
  const found = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) found.push(...(await findNative(entryPath)))
    else if (entry.name.endsWith('.native.css')) found.push(entryPath)
  }
  return found.sort()
}
const nativeList = JSON.parse(await readFile(path.join(tokensRoot, 'native-values.json'), 'utf8'))
const declaredNative = new Set()
for (const file of await findNative(srcRoot)) {
  const css = (await readFile(file, 'utf8')).replaceAll(/\/\*[\s\S]*?\*\//g, '')
  for (const [, name] of css.matchAll(/(--[\w-]+)\s*:/g)) declaredNative.add(name)
}
const unlisted = [...declaredNative].filter(name => !nativeList.values[name])
const unused = Object.keys(nativeList.values).filter(name => !declaredNative.has(name))
if (unlisted.length || unused.length) {
  process.stderr.write(
    [
      ...unlisted.map(
        name => `${name}: declared in a *.native.css file but not listed in native-values.json`
      ),
      ...unused.map(
        name => `${name}: listed in native-values.json but no *.native.css file declares it`
      ),
    ].join('\n') + '\n'
  )
  process.exit(1)
}

if (stale.length) {
  process.stderr.write(
    `Stale DTCG output: ${stale.join(', ')}\nRun pnpm --filter @atom63/styles generate:tokens.\n`
  )
  process.exit(1)
}
process.stdout.write(check ? 'DTCG CSS output is current.\n' : 'Built CSS from DTCG sources.\n')
