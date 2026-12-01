/**
 * Reads the component contract sources in packages/ui-foundation/contracts:
 * components/<slug>.json (one per component), shared/<name>.json (lists several
 * components use) and cross-renderer.json (the components with a SwiftUI
 * renderer, in catalog order). The format is described by
 * contracts/schema/component-intent.schema.json.
 *
 * A source has `lists` (the value lists a contract is made of: axes, states,
 * slots, token slots, or a map such as Frame's presets), a `contract` object
 * whose fields are literals or `{ "$ref": "#/lists/<key>" }` (another file:
 * `./button.json#/lists/sizes`, `../shared/selection.json#/lists/tokenSlots`),
 * optional `parts` with their own lists and contract (Input's `group`), and an
 * optional `crossRenderer` contract. The TypeScript names follow from the
 * component name; `exportPrefix`, `exportName` and `typeName` override them.
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

export const contractsDir = 'packages/ui-foundation/contracts'

export const camel = slug => slug.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase())
export const pascal = name => camel(name).replace(/^./, letter => letter.toUpperCase())
export const singular = name => name.replace(/ies$/, 'y').replace(/s$/, '')

/** Every contract source, keyed by `components/<slug>` or `shared/<name>`. */
export function loadContractSources(root) {
  const sources = new Map()
  for (const folder of ['components', 'shared']) {
    const dir = path.join(root, contractsDir, folder)
    for (const file of readdirSync(dir)
      .filter(name => name.endsWith('.json'))
      .sort()) {
      const name = file.slice(0, -'.json'.length)
      const doc = JSON.parse(readFileSync(path.join(dir, file), 'utf8'))
      const declared = folder === 'components' ? doc.component : doc.shared
      if (declared !== name) {
        throw new Error(`${folder}/${file}: names itself "${declared}"; expected "${name}"`)
      }
      sources.set(`${folder}/${name}`, { id: `${folder}/${name}`, folder, name, doc })
    }
  }
  return sources
}

/** The components with a cross-renderer contract, in catalog order. */
export function loadCrossRendererOrder(root) {
  const index = JSON.parse(
    readFileSync(path.join(root, contractsDir, 'cross-renderer.json'), 'utf8')
  )
  if (index.version !== 3 || !Array.isArray(index.components)) {
    throw new Error('Unsupported cross-renderer index')
  }
  return index.components
}

/** The sections of a source: the main contract, then each part. */
export function sections(source) {
  const prefix = source.doc.exportPrefix ?? camel(source.name)
  const main = {
    source,
    part: null,
    prefix,
    lists: source.doc.lists ?? {},
    contract: source.doc.contract ?? null,
  }
  const parts = Object.entries(source.doc.parts ?? {}).map(([part, value]) => ({
    source,
    part,
    prefix: `${prefix}${pascal(part)}`,
    lists: value.lists ?? {},
    contract: value.contract ?? null,
  }))
  return [main, ...parts]
}

const entryOf = list => (Array.isArray(list) ? { values: list } : list)

/** A list of a section with its TypeScript names. */
export function listInfo(section, key) {
  const list = section.lists[key]
  if (list === undefined) {
    throw new Error(
      `${section.source.id}: no list "${key}"${section.part ? ` in part ${section.part}` : ''}`
    )
  }
  const entry = entryOf(list)
  const kind = entry.entries
    ? 'map'
    : entry.concat
      ? 'concat'
      : entry.flatten
        ? 'flatten'
        : 'values'
  const objects = kind === 'values' && entry.values.some(value => typeof value === 'object')
  const typeName =
    kind === 'map' || objects || entry.typed === false
      ? null
      : (entry.typeName ?? `${pascal(section.prefix)}${pascal(singular(key))}`)
  return {
    section,
    key,
    entry,
    kind,
    exportName: entry.exportName ?? `${section.prefix}${pascal(key)}`,
    typeName,
    aliasesName:
      typeName && entry.deprecatedAliases
        ? `${section.prefix}${pascal(singular(key))}Aliases`
        : null,
  }
}

/**
 * What is wrong with a source's deprecated aliases: each must be a name the
 * list no longer has, and map to a value it does have.
 */
export function aliasProblems(source) {
  const problems = []
  for (const section of sections(source)) {
    for (const key of Object.keys(section.lists)) {
      const info = listInfo(section, key)
      const aliases = info.entry.deprecatedAliases
      if (!aliases) continue
      if (!info.aliasesName) problems.push(`${source.id}: ${key} has aliases but no union type`)
      const values = listValues(info) ?? []
      for (const [alias, target] of Object.entries(aliases)) {
        if (values.includes(alias) || !values.includes(target)) {
          problems.push(
            `${source.id}: ${key} alias "${alias}" must not be a value and must name one ("${target}")`
          )
        }
      }
    }
  }
  return problems
}

/** The values of a list, with concat and flatten resolved; a map has none. */
export function listValues(info) {
  const { entry, kind, section } = info
  if (kind === 'values') return entry.values
  if (kind === 'concat') return entry.concat.flatMap(key => listValues(listInfo(section, key)))
  if (kind === 'flatten') {
    return listValues(listInfo(section, entry.flatten)).flatMap(pair => Object.values(pair))
  }
  return undefined
}

/** Resolves a `$ref` from a section's contract to the list it names. */
export function resolveRef(sources, section, ref) {
  const match = /^(?:(\.\.?\/[\w/-]+)\.json)?#\/(?:parts\/([\w-]+)\/)?lists\/([\w-]+)$/.exec(ref)
  if (!match) throw new Error(`${section.source.id}: unsupported $ref "${ref}"`)
  const [, file, part, key] = match
  let source = section.source
  if (file) {
    const id = path.posix.normalize(path.posix.join(source.folder, file))
    source = sources.get(id)
    if (!source) throw new Error(`${section.source.id}: $ref "${ref}" names a missing file`)
  }
  const target = sections(source).find(
    candidate => candidate.part === (part ?? (file ? null : section.part))
  )
  if (!target) throw new Error(`${section.source.id}: $ref "${ref}" names a missing part`)
  return listInfo(target, key)
}

const isRef = value => value !== null && typeof value === 'object' && typeof value.$ref === 'string'

/** The contract fields of a section, each with the list it refers to or its type. */
export function contractFields(sources, section) {
  const refs = Object.entries(section.contract ?? {})
    .filter(([, value]) => isRef(value))
    .map(([field, value]) => [field, resolveRef(sources, section, value.$ref)])
  const byField = new Map(refs)
  return Object.entries(section.contract ?? {}).map(([field, value]) => {
    if (isRef(value)) return { field, value, list: byField.get(field) }
    if (field === 'accessibility') return { field, value, accessibility: true }
    const axis = /^default([A-Z]\w*)$/.exec(field)?.[1]
    if (axis) {
      const plural = [`${axis}s`, axis.replace(/y$/, 'ies')].map(name =>
        name.replace(/^./, l => l.toLowerCase())
      )
      const named = plural
        .map(name => byField.get(name) ?? (section.lists[name] && listInfo(section, name)))
        .find(Boolean)
      const holding = refs.filter(([, info]) => listValues(info)?.includes(value))
      const list = named ?? (holding.length === 1 ? holding[0][1] : undefined)
      if (list) {
        if (!listValues(list).includes(value)) {
          throw new Error(
            `${section.source.id}: ${field} "${value}" is not one of ${list.exportName}`
          )
        }
        return { field, value, defaultOf: list }
      }
    }
    if (typeof value !== 'string' && typeof value !== 'number') {
      throw new Error(`${section.source.id}: ${field} must be a $ref, a string or a number`)
    }
    return { field, value, primitive: typeof value }
  })
}

const describeValue = value =>
  value !== null && typeof value === 'object'
    ? Object.values(value).map(String).join(' / ')
    : String(value)

const NON_AXIS_FIELDS = new Set(['slots', 'states', 'tokenSlots', 'visualArchetypes'])

/**
 * A component's contract with every reference resolved, for readers that do
 * not resolve lists themselves (the docs site and the CLI). Axes are the list
 * fields other than slots, states, token slots and archetypes, in contract
 * order; a default joins the axis named after it (`defaultSize` → `sizes`),
 * or adds that axis with the values of the list it defaults.
 */
export function resolvedComponent(sources, source) {
  const [main] = sections(source)
  const fields = contractFields(sources, main)
  const values = info => (listValues(info) ?? []).map(describeValue)
  const listOf = field => fields.find(item => item.field === field)?.list
  const aliases = info =>
    info?.entry.deprecatedAliases ? { deprecatedAliases: info.entry.deprecatedAliases } : {}
  const axes = fields
    .filter(item => item.list && item.list.kind !== 'map' && !NON_AXIS_FIELDS.has(item.field))
    .map(item => ({ name: item.field, values: values(item.list), ...aliases(item.list) }))
  for (const item of fields) {
    const axis = /^default([A-Z]\w*)$/.exec(item.field)?.[1]
    if (!axis || item.accessibility) continue
    const name = `${axis.replace(/^./, letter => letter.toLowerCase())}s`
    const existing = axes.find(candidate => candidate.name === name)
    if (existing) existing.default = describeValue(item.value)
    else {
      axes.push({
        name,
        values: item.defaultOf ? values(item.defaultOf) : [],
        ...aliases(item.defaultOf),
        default: describeValue(item.value),
      })
    }
  }
  const named = field => (listOf(field) ? values(listOf(field)) : [])
  const contract = source.doc.contract ?? {}
  return {
    source: `${contractsDir}/${source.folder}/${source.name}.json`,
    exportName: `${main.prefix}Contract`,
    maturity: source.doc.maturity,
    ...(source.doc.description ? { description: source.doc.description } : {}),
    axes,
    slots: named('slots'),
    states: named('states'),
    ...(listOf('states')?.entry.deprecatedAliases
      ? { stateAliases: listOf('states').entry.deprecatedAliases }
      : {}),
    tokenSlots: named('tokenSlots'),
    visualArchetypes: named('visualArchetypes'),
    ...(contract.accessibility ? { accessibility: contract.accessibility } : {}),
    ...(source.doc.composition ? { composition: source.doc.composition } : {}),
    ...(source.doc.intent ? { intent: source.doc.intent } : {}),
    ...(source.doc.crossRenderer ? { crossRenderer: source.doc.crossRenderer } : {}),
  }
}

/**
 * What is wrong with a component's intent layer: every value of a mapped web
 * prop must be mapped or listed as an extension exactly once, mapped values
 * must be values of the intent axes and sizes, and a deprecated extension must
 * name another value of the same prop.
 */
export function intentProblems(sources, source) {
  const intent = source.doc.intent
  if (!intent) return []
  const problems = []
  const where = `${source.id} intent`
  const axes = {
    ...(intent.axes ?? {}),
    ...(intent.sizes ? { size: Object.keys(intent.sizes) } : {}),
  }
  const [main] = sections(source)
  for (const [platform, spec] of Object.entries(intent.platforms ?? {})) {
    for (const [prop, propSpec] of Object.entries(spec.props ?? {})) {
      const { list, map = {}, extensions = {}, aliases = {} } = propSpec
      // A prop with no list (a Swift enum) takes its values from the map and extensions.
      const values = list
        ? (listValues(listInfo(main, list)) ?? [])
        : [...Object.keys(map), ...Object.keys(extensions)]
      for (const [alias, target] of Object.entries(aliases)) {
        if (!values.includes(target) || values.includes(alias)) {
          problems.push(
            `${where}: ${platform} ${prop} alias "${alias}" must name a value and not be one`
          )
        }
      }
      for (const value of values) {
        const count = Number(value in map) + Number(value in extensions)
        if (count !== 1) {
          problems.push(
            `${where}: ${platform} ${prop} "${value}" is ${count ? 'both mapped and an extension' : 'neither mapped nor an extension'}`
          )
        }
      }
      for (const value of [...Object.keys(map), ...Object.keys(extensions)]) {
        if (!values.includes(value))
          problems.push(`${where}: ${platform} ${prop} "${value}" is not one of ${list}`)
      }
      for (const [value, target] of Object.entries(map)) {
        for (const [axis, axisValue] of Object.entries(target)) {
          if (!axes[axis]?.includes(axisValue)) {
            problems.push(
              `${where}: ${platform} ${prop} "${value}" maps to unknown ${axis} "${axisValue}"`
            )
          }
        }
      }
      for (const [value, extension] of Object.entries(extensions)) {
        if (extension.deprecatedFor && !values.includes(extension.deprecatedFor)) {
          problems.push(
            `${where}: ${platform} ${prop} "${value}" is deprecated for unknown "${extension.deprecatedFor}"`
          )
        }
      }
    }
  }
  for (const [alias, canonical] of Object.entries(intent.stateAliases ?? {})) {
    const states = main.lists.states ? listValues(listInfo(main, 'states')) : []
    if (!states.includes(alias)) problems.push(`${where}: state alias "${alias}" is not a state`)
    if (alias === canonical) problems.push(`${where}: state alias "${alias}" names itself`)
  }
  return problems
}

/**
 * The raw values of `enum <name>` in Swift source, in order (a case's name
 * when it has no raw value), or null when the enum is not there.
 */
export function swiftEnumRawValues(swiftSource, name) {
  const body = swiftSource.match(new RegExp(`\\benum ${name}\\b[^{]*\\{([\\s\\S]*?)\\n\\}`))?.[1]
  if (body === undefined) return null
  return [...body.matchAll(/^\s*case\s+`?(\w+)`?(?:\s*=\s*"([^"]*)")?\s*$/gm)].map(
    ([, name, raw]) => raw ?? name
  )
}

/**
 * Where an iOS prop names a hand-written Swift enum (`swiftEnum`), its raw
 * values must be exactly the keys of the prop's map and extensions, so the
 * contract cannot drift from the SwiftUI renderer. `swiftSource` is every
 * Swift file of Atom63UI, concatenated.
 */
export function swiftEnumProblems(sources, swiftSource) {
  const problems = []
  for (const source of sources.values()) {
    const props = source.doc.intent?.platforms?.ios?.props ?? {}
    for (const [prop, spec] of Object.entries(props)) {
      if (!spec.swiftEnum) continue
      const where = `${source.id} intent: ios ${prop}`
      const actual = swiftEnumRawValues(swiftSource, spec.swiftEnum)
      if (!actual) {
        problems.push(`${where}: Swift enum ${spec.swiftEnum} is not in Atom63UI`)
        continue
      }
      const expected = [...Object.keys(spec.map), ...Object.keys(spec.extensions)]
      const missing = actual.filter(value => !expected.includes(value))
      const extra = expected.filter(value => !actual.includes(value))
      if (missing.length || extra.length) {
        problems.push(
          `${where}: ${spec.swiftEnum} has ${actual.join(', ')}; the contract maps ${expected.join(', ')}`
        )
      }
    }
  }
  return problems
}
