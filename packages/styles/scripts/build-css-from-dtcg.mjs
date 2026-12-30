/**
 * Builds token CSS from DTCG source files (Design Tokens Format Module 2025.10).
 *
 * Each `<name>.tokens.json` under packages/design/tokens produces `src/<key>.css` (token-sources.mjs): one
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
 * A set with no sources may name other sets of its file in `$extensions["io.atom63.css"].restore`
 * (`["09-ios"]`): it then declares, under its selector, the plain-`:root` expression of every
 * token those sets declare, so a scope that undoes them (a nested `web` design language
 * inside `ios`) starts again from the defaults.
 *
 * A set with no sources may set `$extensions["io.atom63.css"].themeScope: true`: it then
 * declares again, under its selector (`[data-a63-theme]`), every token that differs by
 * theme, so a theme scope nested in another starts from the defaults instead of
 * inheriting the outer theme's values. A set with `colorScope: true` does the same on brand,
 * surface and mode scopes for plain `:root` tokens that read a brand, surface or mode value.
 * Both are filled by `fillScopes`, which also writes each theme's rescope rule.
 *
 * A token whose value is computed in CSS keeps a plain DTCG `$value` (its main
 * input, usually an alias, which is what other readers see) and puts
 * how it is computed in `$extensions["io.atom63.derive"]`, as an expression tree
 * (ADR 0010; `packages/design/lib/expression.mjs` and its schema). The build prints
 * the tree as CSS; `{ "ref": "token.path" }` becomes `var(--token-path)` and must
 * name an existing token. Example: the auto brand ramp,
 * `{ "var": "--color-auto-50", "fallback": { "ref": "color.brand.blue.50" } }` over
 * `$value` `"{color.brand.blue.50}"`.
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
 * reason in `packages/design/tokens/native-values.json`, and every listed entry must still
 * exist; `--check` enforces both, so a new hand-written value needs a reviewed
 * entry. See docs/design-system/token-single-source.md.
 *
 * Usage: node scripts/build-css-from-dtcg.mjs [--check]
 */
import { readdirSync, readFileSync } from 'node:fs'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import prettier from 'prettier'

import { print, references as readsOf } from '../../design/lib/expression.mjs'
import {
  orderSourceKeys,
  readTokenSourceJson,
  sourceOfKey,
  tokenSourceKeys,
  tokenSourcesDir,
} from '../../design/scripts/token-sources.mjs'

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcRoot = path.join(packageRoot, 'src')

/**
 * The token sources are written in packages/design/tokens and read there (token-sources.mjs). A
 * source's path in this script is where its CSS is served, `src/<key>` with the `.css` extension
 * (a theme folder's `themes/<id>/theme.resolver.json` builds `src/themes/<id>.css`).
 */
const keyOf = sourcePath => path.relative(srcRoot, sourcePath).split(path.sep).join('/')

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

/**
 * Atom63's `transform` type (DTCG has none): a list of operations, each one key naming the
 * function, `[{ "translateY": { "value": 1, "unit": "px" } }]` or `[{ "scale": 0.97 }]`. An
 * empty list is CSS `none`.
 */
const TRANSFORM_FUNCTIONS = ['translateX', 'translateY', 'scale']

function formatTransform(value, name) {
  if (!Array.isArray(value)) throw new Error(`${name}: a transform $value is a list of operations`)
  if (value.length === 0) return 'none'
  return value
    .map(operation => {
      const entries = Object.entries(operation)
      const [fn, argument] = entries[0] ?? []
      if (entries.length !== 1 || !TRANSFORM_FUNCTIONS.includes(fn))
        throw new Error(
          `${name}: a transform operation is one of ${TRANSFORM_FUNCTIONS.join(', ')}`
        )
      if (fn === 'scale') {
        if (typeof argument !== 'number') throw new Error(`${name}: scale takes a number`)
        return `scale(${argument})`
      }
      if (typeof argument?.value !== 'number' || typeof argument.unit !== 'string')
        throw new Error(`${name}: ${fn} takes a dimension`)
      return `${fn}(${argument.value}${argument.unit})`
    })
    .join(' ')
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

/**
 * Tokens of a file the default entry does not load (`$extensions["io.atom63.css"].inline`
 * on the document, such as the Tailwind palette), as name → literal value. An alias or
 * derive placeholder that names one gets the value written in, not `var(--name)`, so
 * the tokens that read it resolve without that file. Filled before any file renders.
 */
const inlinedValues = new Map()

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
    return inlinedValues.get(target) ?? `var(--${target})`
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
          // A zero spread is left out: it draws the same box-shadow, and the value then
          // also works where CSS takes no spread (text-shadow, filter: drop-shadow()).
          const spread = layer.spread?.value === 0 ? [] : [layer.spread]
          const lengths = [layer.offsetX, layer.offsetY, layer.blur, ...spread].map(length =>
            formatValue('dimension', length, name, knownNames)
          )
          const color = formatValue('color', layer.color, name, knownNames)
          return `${layer.inset ? 'inset ' : ''}${lengths.join(' ')} ${color}`
        })
        .join(', ')
    }
    case 'gradient': {
      // DTCG gradient stops; an empty list is CSS `none` (no layer), as for shadows. The
      // geometry (direction, radial size and centre) is not part of the DTCG type: a token
      // that needs it keeps it in its derive tree, which the build prints instead.
      if (!Array.isArray(value)) throw new Error(`${name}: a gradient $value is a list of stops`)
      if (value.length === 0) return 'none'
      const stops = value.map(stop => {
        const color = formatValue('color', stop.color, name, knownNames)
        return stop.position === undefined ? color : `${color} ${stop.position * 100}%`
      })
      return `linear-gradient(${stops.join(', ')})`
    }
    case 'transform':
      return formatTransform(value, name)
    case 'strokeStyle':
      if (typeof value !== 'string')
        throw new Error(`${name}: only keyword stroke styles are supported`)
      return value
    default:
      throw new Error(`${name}: unsupported $type "${type}"`)
  }
}

/**
 * Expands an `io.atom63.derive` expression tree, printed as CSS by
 * `packages/design/lib/expression.mjs`: `{a.b}` → `var(--a-b)`, and
 * `{$value}` → the token's own `$value`, so a formula over a literal does not
 * repeat it (`calc({$value} * var(--typography-scale, 1))`).
 */
function formatDerive(expression, name, knownNames, plain) {
  if (expression === null || typeof expression !== 'object') {
    throw new Error(
      `${name}: $extensions["io.atom63.derive"] must be an expression tree (packages/design/lib/expression.mjs)`
    )
  }
  return print(expression).replaceAll(/\{([^{}]+)\}/g, (_, reference) => {
    if (reference === '$value') return plain
    const target = aliasTarget(reference)
    if (!knownNames.has(target))
      throw new Error(`${name}: derive {${reference}} has no target token`)
    return inlinedValues.get(target) ?? `var(--${target})`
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

/** Expands a source file into CSS rules: [{ selector, groups }]. */
function toRules(sourcePath, document) {
  if (sourcePath.endsWith('.tokens.json'))
    return [{ selector: ':root', groups: [document], source: '#' }]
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
          return {
            key: context,
            selector,
            groups: inline(sources),
            source: `#/modifiers/${name}/contexts/${context}`,
          }
        })
      modifierRules = addContextGate(sourcePath, document, modifierRules)
    }
  }
  const order =
    document.resolutionOrder ?? (modifierName ? [{ $ref: `#/modifiers/${modifierName}` }] : [])
  const rules = order.flatMap(({ $ref }) => {
    if (modifierName && $ref === `#/modifiers/${modifierName}`) return modifierRules
    const setName = /^#\/sets\/(.+)$/.exec($ref ?? '')?.[1]
    const set = setName && document.sets?.[setName]
    if (!set) throw new Error(`${sourcePath}: resolutionOrder entry ${$ref} does not resolve`)
    const { selector, atRule, rederive, restore, themeScope, colorScope } =
      set.$extensions?.['io.atom63.css'] ?? {}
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
      return [
        { selector, atRule, groups: [], rederive: aliasTarget(seed), source: `#/sets/${setName}` },
      ]
    }
    if (restore !== undefined) {
      if (!Array.isArray(restore) || set.sources.length > 0) {
        throw new Error(
          `${sourcePath}: set "${setName}": restore must list set names on a set with no sources`
        )
      }
      for (const name of restore) {
        if (!document.sets?.[name]) {
          throw new Error(`${sourcePath}: set "${setName}": restore names no set "${name}"`)
        }
      }
      return [{ selector, atRule, groups: [], restore, source: `#/sets/${setName}` }]
    }
    if (themeScope !== undefined) {
      if (themeScope !== true || set.sources.length > 0) {
        throw new Error(
          `${sourcePath}: set "${setName}": themeScope must be true on a set with no sources`
        )
      }
      return [{ selector, atRule, groups: [], themeScope: true, source: `#/sets/${setName}` }]
    }
    if (colorScope !== undefined) {
      if (colorScope !== true || set.sources.length > 0) {
        throw new Error(
          `${sourcePath}: set "${setName}": colorScope must be true on a set with no sources`
        )
      }
      return [{ selector, atRule, groups: [], colorScope: true, source: `#/sets/${setName}` }]
    }
    return [
      { key: setName, selector, atRule, groups: inline(set.sources), source: `#/sets/${setName}` },
    ]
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
    {
      selector: rescope.selector,
      groups: [],
      rescope: { light, dark, base },
      source: '#/$extensions/io.atom63.css/rescope',
    },
    ...rules.slice(index + 1),
  ]
}

/**
 * `$extensions["io.atom63.css"].gate` (`{ context, switch, selector }`) re-declares
 * the tokens of one context that read other tokens on more scopes, so a scope that
 * changes what they read (a nested `[data-a63-surface]` under
 * `[data-a63-os='windows']`) recomputes them instead of inheriting the values the
 * context's own element resolved. The `switch` custom property says which context is
 * nearest: the gated context declares it empty and every other context declares it
 * `initial`, and each re-declared token becomes `var(<switch>) <value>`, so it
 * resolves only where the nearest context is the gated one and is guaranteed-invalid
 * (unset, a reader's fallback applies) everywhere else, like a token the other
 * contexts never declare. Only a token no other context declares can be gated. The
 * rule goes right after the context rules.
 */
function addContextGate(sourcePath, document, rules) {
  const gate = document.$extensions?.['io.atom63.css']?.gate
  if (!gate) return rules
  const { context, switch: toggle, selector } = gate
  if (!context || !toggle?.startsWith('--') || !selector) {
    throw new Error(`${sourcePath}: gate needs a context, a --switch and a selector`)
  }
  const gated = rules.find(rule => rule.key === context)
  if (!gated) throw new Error(`${sourcePath}: gate names unknown context "${context}"`)
  const others = rules.filter(rule => rule !== gated)
  // A token reads another when its value is an alias (a derive expression keeps its
  // main input there) or its expression names one.
  const reads = ([, , value, derive]) =>
    (typeof value === 'string' && /\{[^{}$]+\}/.test(value)) ||
    (derive !== undefined && readsOf(derive).some(reference => reference !== '$value'))
  const names = tokensOf([gated])
    .filter(reads)
    .map(([name]) => name)
  if (names.length === 0) throw new Error(`${sourcePath}: gate matches no token`)
  for (const rule of others) {
    for (const [name] of tokensOf([rule])) {
      if (names.includes(name)) {
        throw new Error(`${sourcePath}: gate: ${name} is declared by "${rule.key}" too`)
      }
    }
  }
  gated.raw = [...(gated.raw ?? []), `${toggle}: ;`]
  for (const rule of others) rule.raw = [...(rule.raw ?? []), `${toggle}: initial;`]
  // A token some contexts leave out would be inherited from an outer context of another
  // kind (a macOS window inside a Windows desktop); each context's own attribute resets
  // it, as `:root` has nothing to inherit.
  const attribute = document.$extensions['io.atom63.css'].attribute
  const declared = new Map(rules.map(rule => [rule, new Set(tokensOf([rule]).map(([n]) => n))]))
  const all = new Set([...declared.values()].flatMap(set => [...set]))
  const resets = rules.flatMap(rule => {
    const missing = [...all].filter(name => !declared.get(rule).has(name) && !names.includes(name))
    if (missing.length === 0) return []
    return [
      {
        selector: `[${attribute}='${rule.key}']`,
        groups: [],
        raw: missing.map(name => `--${name}: initial;`),
        source: '#/$extensions/io.atom63.css/gate',
      },
    ]
  })
  return [
    ...rules,
    ...resets,
    {
      selector,
      groups: [],
      gate: { rule: gated, names, toggle },
      source: '#/$extensions/io.atom63.css/gate',
    },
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
  return emit.map(({ context, selector, atRule, values }, index) => {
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
    return {
      selector,
      atRule,
      groups: [Object.fromEntries(declared)],
      source: `#/$extensions/io.atom63.css/emit/${index}`,
    }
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

/** The branches of a selector list, split at the commas outside parentheses. */
function splitSelectorList(selector) {
  return selector.split(/,(?![^(]*\))/)
}

/**
 * A theme rule on scopes below the theme's element (`[data-a63-theme='aqua'] :is(.dark, …)`,
 * `[data-a63-theme='retro'] [data-a63-radius]`) stops at a nested theme: each such branch
 * gets `:not(…)` for an element that is, or sits inside, another theme scope nested in this
 * theme. Only descendants change, so the theme's root element resolves as before. A second
 * branch takes the rule up again where the theme is nested in itself through another
 * (aqua > modern > aqua), and stops in turn at the next theme nested in that one.
 *
 * A branch that ends in a list of scopes (`:is([data-a63-brand], .dark, …)`) is written once per
 * scope. An engine files a rule under a class or attribute of its last element; it does not look
 * into a list, so such a rule is tried on every element of the page, `:not(…)` and all. WebKit
 * spent about 95% of its style time there (docs/runs/2026-12-30-theme-selector-cost.md). Every
 * scope in a list has the specificity of the list, so the cascade is the same.
 */
function stopAtNestedTheme(selector) {
  return splitSelectorList(selector)
    .flatMap(branch => {
      const list = /^([\s\S]*\s):is\(([^()]*)\)(\s*)$/.exec(branch)
      if (!list) return [branch]
      const [, lead, scopes, trail] = list
      return splitSelectorList(scopes).map(scope => `${lead}${scope.trim()}${trail}`)
    })
    .map(branch => {
      const match = /^(\s*)(\[data-a63-theme='([\w-]+)'\])(\s+[\s\S]*\S)(\s*)$/.exec(branch)
      if (!match) return branch
      const [, lead, scope, name, rest, trail] = match
      const other = `[data-a63-theme]:not([data-a63-theme='${name}'])`
      const again = `${scope} ${other} ${scope}`
      return [scope, again]
        .map(start => `${lead}${start}${rest}:not(${start} ${other}, ${start} ${other} *)${trail}`)
        .join(',')
    })
    .join(',')
}

function render(sourcePath, document, rules, knownNames) {
  // POSIX separators, so the header is the same when generated on Windows.
  const relativeSource = `${tokenSourcesDir}/${sourceOfKey(keyOf(sourcePath))}`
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
  // ADR 0010 provenance: every rule names the part of its DTCG source it comes from, and the
  // token manifest copies that into each entry's `source`.
  const provenance = pointer => {
    if (!pointer) throw new Error(`${relativeSource}: a generated rule has no source pointer`)
    return `/* source: ${relativeSource}${pointer} */\n`
  }
  const selectorOf = rule =>
    provenance(rule.source) +
    (cascadeLayer(sourcePath) === 'a63.themes' ? stopAtNestedTheme(rule.selector) : rule.selector)
  const carry = document.$extensions?.['io.atom63.css']?.carry
  const carried = (name, derive) =>
    carry !== undefined &&
    (name === carry.group || name.startsWith(`${carry.group}-`)) &&
    derive !== undefined &&
    print(derive).includes('{$value}')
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
      return `${selectorOf(rule)} {\n${comment}${declarations.join('\n')}\n}\n`
    }
    if (rule.gate) {
      const values = expressions(rule.gate.rule)
      const declarations = rule.gate.names.map(
        name => `  --${name}: var(${rule.gate.toggle}) ${values.get(name)};`
      )
      const comment =
        '  /* The gated context again, on scopes that change what it reads, only where it is the nearest context. */\n'
      return `${selectorOf(rule)} {\n${comment}${declarations.join('\n')}\n}\n`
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
    const block = `${selectorOf(rule)} {\n${declarations.join('\n')}\n}\n`
    // A set may sit inside a conditional group rule (`@media …`, `@supports …`).
    return rule.atRule ? `${rule.atRule} {\n${block}}\n` : block
  })
  const own = rules.map(rule => rule.atRule?.startsWith('@layer') ?? false)
  if (carry?.selector) {
    if (carriedExpressions.size === 0) throw new Error(`${sourcePath}: carry matches no token`)
    const declarations = [...carriedExpressions].map(([name, css]) => `  --${name}: ${css};`)
    blocks.push(
      `${provenance('#/$extensions/io.atom63.css/carry')}${carry.selector} {\n${declarations.join('\n')}\n}\n`
    )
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
for (const key of orderSourceKeys(tokenSourceKeys().map(([key]) => key))) {
  const sourcePath = path.join(srcRoot, key)
  const document = readTokenSourceJson(key)
  sources.push([sourcePath, document, toRules(sourcePath, document)])
}
fillRederivedRules(sources)
for (const [sourcePath, document] of sources) {
  if (document.$extensions?.['io.atom63.css']?.inline !== true) continue
  for (const [name, type, value, derive] of walk(document, [])) {
    if (derive !== undefined || (typeof value === 'string' && ALIAS.test(value))) {
      throw new Error(`${sourcePath}: ${name}: an inlined file holds literal values only`)
    }
    // The comment names the token the value came from; the manifest keeps it as an alias.
    inlinedValues.set(name, `${formatValue(type, value, name, new Set())} /* --${name} */`)
  }
}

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
        const references = [
          ...(typeof $value === 'string'
            ? [...$value.matchAll(/\{([^{}]+)\}/g)].map(([, reference]) => reference)
            : []),
          ...(derive === undefined ? [] : readsOf(derive)),
        ]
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
      if (rule.restore) {
        const names = new Set(
          tokensOf(rules.filter(other => rule.restore.includes(other.key))).map(([name]) => name)
        )
        for (const name of names) {
          if (!rootTokens.has(name)) {
            throw new Error(`${sourcePath}: restore: ${name} is not a :root token`)
          }
        }
        rule.groups = [
          Object.fromEntries(
            [...rootTokens]
              .filter(([name]) => names.has(name))
              .map(([name, { node }]) => [name, node])
          ),
        ]
        continue
      }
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

fillScopes(sources)

/**
 * Splits hand-written CSS into its style rules: [{ selector, atRules, declarations }],
 * declarations as [name, value] for custom properties. Enough for the package's own
 * `*.native.css` files: no strings with braces or semicolons in them.
 */
function parseCssRules(css) {
  const text = css.replaceAll(/\/\*[\s\S]*?\*\//g, '')
  const rules = []
  const stack = []
  let start = 0
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (char === '{') {
      stack.push(text.slice(start, index).trim())
      start = index + 1
    } else if (char === '}') {
      const prelude = stack.pop()
      const body = text.slice(start, index)
      if (!prelude.startsWith('@')) {
        const declarations = []
        let depth = 0
        let from = 0
        for (let at = 0; at <= body.length; at++) {
          const c = body[at]
          if (c === '(') depth++
          else if (c === ')') depth--
          else if ((c === ';' && depth === 0) || at === body.length) {
            const declaration = body.slice(from, at).trim()
            from = at + 1
            const match = /^(--[\w-]+)\s*:([\s\S]*)$/.exec(declaration)
            if (match) declarations.push([match[1].slice(2), match[2].trim()])
          }
        }
        rules.push({
          selector: prelude.replace(/\s+/g, ' '),
          atRules: stack.filter(p => p.startsWith('@')),
          declarations,
        })
      }
      start = index + 1
    } else if (char === ';' && stack.length === 0) {
      start = index + 1
    }
  }
  return rules
}

/**
 * Fills the scope sets and the themes' rescope rules. A custom property resolves where
 * it is declared, so a token keeps the value an ancestor resolved unless a rule on the
 * nearer scope declares it again. Three kinds of scope are covered here:
 *
 * - `themeScope` (`[data-a63-theme]`): a theme declares its values on its own element
 *   only, so under a theme nested in another, a token the inner theme does not set keeps
 *   the outer theme's value, and a `:root` token that reads a theme's value keeps the one
 *   `:root` resolved. The set declares again each token that differs by theme (a theme
 *   sets it, or it reads one that does) with its default.
 * - `colorScope` (brand, surface and mode scopes): a `:root` token that reads a brand,
 *   surface or mode value (a widget fill reads the overlay surface) is declared again.
 * - each theme's rescope (`[data-a63-theme='<name>']` and the brand, surface and mode
 *   scopes below it): every token the theme sets that those scopes change, or that a
 *   rule outside the themes declares again on them, keyed to the nearest mode scope, and
 *   every `:root` token that reads one of the theme's own mode pairs.
 *
 * A default is the token's plain `:root` expression (with any element rules no scope
 * attribute keys, such as a widget kind, left to win as they do over `:root`), its mode
 * pair keyed to the nearest mode scope, or `initial` for a token only themes declare. A
 * token that any other rule declares (a density, radius, input, design-language,
 * form-factor or window scope, a media query) is left out: declared again here it would
 * override that rule's value from an ancestor. On the root element every rule gives
 * the value it had, so a page with one scope of each kind resolves exactly as before.
 */
function fillScopes(sources) {
  const targetsOf = key => sources.flatMap(([, , rules]) => rules.filter(rule => rule[key]))
  const [themeTarget, ...extraTheme] = targetsOf('themeScope')
  const [colorTarget, ...extraColor] = targetsOf('colorScope')
  if (extraTheme.length > 0 || extraColor.length > 0) {
    throw new Error('only one set may have themeScope, and one colorScope')
  }
  const isTheme = sourcePath =>
    path.relative(packageRoot, sourcePath).split(path.sep).join('/').startsWith('src/themes/')
  const expressionsOf = rule =>
    new Map(
      tokensOf([rule]).map(([name, type, value, derive]) => {
        const plain = formatValue(type, value, name, knownNames)
        return [name, derive === undefined ? plain : formatDerive(derive, name, knownNames, plain)]
      })
    )
  const switched = (lightValue, darkValue) =>
    lightValue === darkValue
      ? lightValue
      : `var(--a63-if-light, ${lightValue}) var(--a63-if-dark, ${darkValue})`
  const references = css => [...css.matchAll(/var\(\s*--([\w-]+)/g)].map(([, name]) => name)
  const scoped =
    /data-a63-|data-window-size|data-density|data-input|data-design-language|\.light|\.dark/
  const colorKeyed = /data-a63-brand|data-a63-surface|data-a63-mode|\.light\b|\.dark\b/
  const kindOf = (selector, atRule) => {
    if (atRule) return 'other'
    const normalized = selector.replace(/\s+/g, ' ').trim()
    // `:root, [data-a63-theme]` (elevation) already declares again what the theme scope would.
    if (
      normalized.split(/\s*,\s*/).every(branch => [':root', '[data-a63-theme]'].includes(branch))
    ) {
      return 'root'
    }
    // A ground is a container inside a scope; a theme nested in one starts from the page's well again.
    if (/^\[data-a63-ground=['"]?[\w-]+['"]?\]$/.test(normalized)) return 'element'
    return scoped.test(normalized) || normalized.includes(':root') ? 'other' : 'element'
  }

  /** name → [{ kind: 'root' | 'element' | 'mode' | 'other', css, color }] outside the themes. */
  const declarations = new Map()
  const declare = (name, entry) => {
    if (!declarations.has(name)) declarations.set(name, [])
    declarations.get(name).push(entry)
  }
  /** theme name → { file rules, part → Map(name → css) } for base, light, dark and other rules. */
  const themes = new Map()
  const themeOf = selector => /\[data-a63-theme=['"]?([\w-]+)['"]?\]/.exec(selector)?.[1]
  const partOf = selector => {
    const normalized = selector.replace(/\s+/g, ' ').trim()
    if (/^\[data-a63-theme=['"]?[\w-]+['"]?\]$/.test(normalized)) return 'base'
    if (/\[data-a63-theme=['"]?[\w-]+['"]?\]\s/.test(normalized.split(',')[0])) return 'other'
    if (/\.dark|mode=['"]?dark/.test(normalized)) return 'dark'
    if (/\.light|mode=['"]?light/.test(normalized)) return 'light'
    return 'other'
  }
  const themeEntry = (sourcePath, name) => {
    if (!themes.has(name)) {
      themes.set(name, {
        sourcePath,
        base: new Map(),
        light: new Map(),
        dark: new Map(),
        other: new Map(),
      })
    }
    return themes.get(name)
  }

  for (const [sourcePath, , rules] of sources) {
    if (isTheme(sourcePath)) {
      for (const rule of rules) {
        if (rule.rescope) continue
        // A value a theme declares wherever a brand is, not on its own scope, has nothing to reset.
        if (!rule.selector.includes('data-a63-theme')) continue
        const theme = themeEntry(sourcePath, themeOf(rule.selector))
        theme.rules = rules
        // A rule under a media query applies on top of the mode pair, so it is no part of it.
        const part = rule.atRule ? 'other' : partOf(rule.selector)
        for (const [name, css] of expressionsOf(rule)) theme[part].set(name, css)
      }
      continue
    }
    const rescope = rules.find(rule => rule.rescope)?.rescope
    const pair = rescope ? [rescope.light, rescope.dark, rescope.base].filter(Boolean) : []
    for (const rule of rules) {
      if (rule.themeScope || rule.colorScope) continue
      if (rule.rescope) {
        const light = expressionsOf(rescope.light)
        const dark = expressionsOf(rescope.dark)
        const base = rescope.base ? expressionsOf(rescope.base) : new Map()
        for (const name of new Set([...light.keys(), ...dark.keys()])) {
          const lightValue = light.get(name) ?? base.get(name)
          const darkValue = dark.get(name) ?? light.get(name) ?? base.get(name)
          if (lightValue === undefined) continue
          declare(name, { kind: 'mode', css: switched(lightValue, darkValue), color: true })
        }
        continue
      }
      const inPair = pair.includes(rule)
      const color = colorKeyed.test(rule.selector)
      // A token only the base set of a mode pair declares is a plain declaration on its selector.
      const switches = rescope
        ? new Set([...tokensOf([rescope.light]), ...tokensOf([rescope.dark])].map(([name]) => name))
        : new Set()
      for (const [name, css] of expressionsOf(rule)) {
        const paired = inPair && (rule !== rescope.base || switches.has(name))
        // A rederive or restore rule repeats the :root expression, so it is a :root declaration here.
        const kind = paired
          ? 'mode'
          : rule.rederive || rule.restore
            ? 'root'
            : kindOf(rule.selector, rule.atRule)
        declare(name, { kind, css, color })
      }
    }
  }
  // Hand-written values.
  const nativeFiles = readdirSyncDeep(path.join(packageRoot, 'src')).filter(file =>
    file.endsWith('.native.css')
  )
  for (const file of nativeFiles) {
    for (const rule of parseCssRules(readFileSync(file, 'utf8'))) {
      if (isTheme(file)) {
        const theme = themeEntry(file, themeOf(rule.selector))
        const part = partOf(rule.selector)
        for (const [name, css] of rule.declarations) {
          // The generated rules come after the native ones and win on the same element.
          if (!theme[part].has(name)) theme[part].set(name, css)
        }
        continue
      }
      // A forced-colors rule overrides every scope at once (its selector names the theme
      // scopes too), so it is no default for a theme scope to declare again.
      if (rule.atRules.some(atRule => /forced-colors\s*:\s*active/.test(atRule))) continue
      const color = colorKeyed.test(rule.selector)
      for (const [name, css] of rule.declarations) {
        declare(name, { kind: kindOf(rule.selector, rule.atRules.join(' ')), css, color })
      }
    }
  }
  const themeTokens = new Set(
    [...themes.values()].flatMap(theme =>
      ['base', 'light', 'dark', 'other'].flatMap(part => [...theme[part].keys()])
    )
  )

  /** Every expression a token has anywhere, for the closures. */
  const expressions = new Map()
  const addExpression = (name, css) => {
    if (!expressions.has(name)) expressions.set(name, [])
    expressions.get(name).push(css)
  }
  for (const [name, entries] of declarations)
    for (const { css } of entries) addExpression(name, css)
  for (const theme of themes.values()) {
    for (const part of ['base', 'light', 'dark', 'other']) {
      for (const [name, css] of theme[part]) addExpression(name, css)
    }
  }
  const closure = (seeds, from = expressions) => {
    const found = new Set(seeds)
    for (let grew = true; grew;) {
      grew = false
      for (const [name, list] of from) {
        if (found.has(name)) continue
        if (list.some(css => references(css).some(reference => found.has(reference)))) {
          found.add(name)
          grew = true
        }
      }
    }
    return found
  }
  const outsideThemes = new Map(
    [...declarations].map(([name, entries]) => [name, entries.map(entry => entry.css)])
  )

  /** The default of a token at a scope, or undefined when it has none to declare. */
  /** A token with one expression on every scope it is declared on, so it differs by no mode. */
  const plain = name => {
    const entries = (declarations.get(name) ?? []).filter(entry => entry.kind !== 'element')
    return (
      entries.length > 0 &&
      entries.every(entry => entry.kind !== 'other') &&
      new Set(entries.map(entry => entry.css.replace(/\s+/g, ' '))).size === 1
    )
  }
  const defaultOf = name => {
    const entries = declarations.get(name) ?? []
    if (entries.length === 0) return themeTokens.has(name) ? 'initial' : undefined
    if (entries.some(entry => entry.kind === 'other')) return undefined
    const roots = entries.filter(entry => entry.kind === 'root')
    const modes = entries.filter(entry => entry.kind === 'mode')
    if (roots.length > 0 && modes.length > 0 && !plain(name)) return undefined
    // The last plain :root declaration is the one that applies.
    if (roots.length > 0) return roots.at(-1).css
    const rescoped = modes.filter(entry => entry.css.includes('--a63-if-light'))
    if (rescoped.length > 0) return rescoped.at(-1).css
    // A mode pair that is the same in both modes declares one value.
    return new Set(modes.map(entry => entry.css)).size === 1 ? modes[0].css : undefined
  }
  const declareAll = names =>
    [...names].sort().flatMap(name => {
      const css = defaultOf(name)
      return css === undefined ? [] : [`--${name}: ${css};`]
    })

  // Theme scope: tokens that differ by theme.
  const byTheme = closure(themeTokens, outsideThemes)
  if (themeTarget) themeTarget.raw = declareAll([...byTheme])

  // Colour scopes: plain :root tokens that read a brand, surface or mode value.
  const colorSeeds = [...declarations]
    .filter(([, entries]) => entries.some(entry => entry.color))
    .map(([name]) => name)
  const byColor = closure(colorSeeds)
  const colorDeclared = new Set()
  if (colorTarget) {
    const names = [...byColor].filter(name => {
      const entries = declarations.get(name) ?? []
      return (
        entries.length > 0 &&
        (entries.every(entry => entry.kind === 'root' || entry.kind === 'element') || plain(name))
      )
    })
    colorTarget.raw = declareAll(names)
    for (const line of colorTarget.raw) colorDeclared.add(/^--([\w-]+):/.exec(line)[1])
  }
  // Tokens any rule outside the themes declares on a brand, surface or mode scope.
  for (const [name, entries] of declarations) {
    if (entries.some(entry => entry.color)) colorDeclared.add(name)
  }

  // Each theme's rescope: on its element and on the colour scopes below it, every token it
  // sets that those scopes change or declare again, keyed to the nearest mode scope.
  for (const [name, theme] of themes) {
    if (!theme.rules) continue
    const lines = []
    const names = new Set([...theme.base.keys(), ...theme.light.keys(), ...theme.dark.keys()])
    // A token only the dark rule declares keeps its default in light mode.
    const valuesOf = token => [
      theme.light.get(token) ?? theme.base.get(token) ?? defaultOf(token),
      theme.dark.get(token) ?? theme.light.get(token) ?? theme.base.get(token),
    ]
    // The theme's own mode pairs, and what reads one: only the theme may give the token a mode.
    const byMode = closure(
      [...names].filter(token => valuesOf(token)[0] !== valuesOf(token)[1]),
      new Map([...names].map(token => [token, valuesOf(token).filter(Boolean)]))
    )
    for (const token of [...names].sort()) {
      const [lightValue, darkValue] = valuesOf(token)
      if (lightValue === undefined || lightValue === 'initial') continue
      if (!byMode.has(token) && !byColor.has(token) && !colorDeclared.has(token)) continue
      lines.push(`--${token}: ${switched(lightValue, darkValue)};`)
    }
    // A :root token that reads one of those pairs (an elevation reads a shadow) keeps the mode
    // the theme's element resolved, unless a nested scope declares it again.
    for (const token of [...closure(byMode, outsideThemes)].sort()) {
      if (names.has(token) || colorDeclared.has(token)) continue
      const css = defaultOf(token)
      if (css !== undefined && css !== 'initial') lines.push(`--${token}: ${css};`)
    }
    const at = theme.rules.findIndex(rule => rule.rescope)
    const rule = {
      // Declared by the theme's own rescope, or else derived from the theme's sets.
      source: at >= 0 ? theme.rules[at].source : '#/sets',
      selector: `[data-a63-theme='${name}'],\n[data-a63-theme='${name}'] :is([data-a63-brand], [data-a63-surface], [data-a63-panel], .light, .dark, [data-a63-mode])`,
      groups: [],
      raw: [
        '/* The theme again on its element and the brand, surface, panel and mode scopes below it, keyed to the nearest mode scope. */',
        ...lines,
      ],
    }
    if (lines.length === 0) {
      if (at >= 0) theme.rules.splice(at, 1)
    } else if (at >= 0) {
      theme.rules.splice(at, 1, rule)
    } else {
      const dark = theme.rules.findLastIndex(
        candidate => !candidate.atRule && partOf(candidate.selector) !== 'other'
      )
      theme.rules.splice(dark + 1, 0, rule)
    }
  }
}

function readdirSyncDeep(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const entryPath = path.join(directory, entry.name)
    return entry.isDirectory() ? readdirSyncDeep(entryPath) : [entryPath]
  })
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
async function findNative(directory) {
  const found = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) found.push(...(await findNative(entryPath)))
    else if (entry.name.endsWith('.native.css')) found.push(entryPath)
  }
  return found.sort()
}
const nativeList = readTokenSourceJson('tokens/native-values.json')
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
