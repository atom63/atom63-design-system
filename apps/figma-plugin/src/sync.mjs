/**
 * The sync engine: compares a `Spec` with the open file's local variables and styles and
 * writes the difference. It depends only on the Spec and the Figma plugin API (passed in, so
 * tests can use a fake). Match by name; running it twice writes nothing the second time;
 * nothing is deleted unless `prune`; `dryRun` guards every write, so Compare is Sync without
 * the writes.
 *
 * @typedef {'add' | 'update' | 'same' | 'extra' | 'conflict'} Status
 * @typedef {{ kind: 'collection' | 'mode' | 'variable' | 'effectStyle' | 'textStyle',
 *   name: string, collection?: string, status: Status, detail?: string }} Change
 * @typedef {{ changes: Change[], warnings: string[],
 *   counts: Record<Status, number> }} Report
 */

const COLOR_TOLERANCE = 0.5 / 255
const NUMBER_TOLERANCE = 1e-6
const OPACITY_TOLERANCE = 1e-3
const EASING_TOLERANCE = 1e-4

/** Figma reads descriptions back HTML-escaped. */
export function unescapeHtml(text) {
  return String(text || '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

const hex = c =>
  '#' +
  [c.r, c.g, c.b]
    .map(v =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('') +
  (c.a === undefined || c.a >= 1 ? '' : `/${Math.round(c.a * 100)}%`)

const sameColor = (x, y) =>
  ['r', 'g', 'b'].every(k => Math.abs(x[k] - y[k]) <= COLOR_TOLERANCE) &&
  Math.abs((x.a === undefined ? 1 : x.a) - (y.a === undefined ? 1 : y.a)) <= COLOR_TOLERANCE

const sortedJoin = list => list.slice().sort().join(',')

/**
 * @param {import('./spec.mjs').Spec} spec
 * @param {{ dryRun?: boolean, prune?: boolean, styles?: boolean }} options
 * @param {any} figma the plugin API (`figma` in the sandbox)
 * @returns {Promise<Report>}
 */
export async function sync(spec, options, figma) {
  const { dryRun = true, prune = false, styles = true } = options || {}
  /** @type {Change[]} */
  const changes = []
  const warnings = []
  const note = (kind, name, status, detail, collection) =>
    changes.push({
      kind,
      name,
      status,
      ...(collection ? { collection } : {}),
      ...(detail ? { detail } : {}),
    })

  const api = figma.variables
  const collections = await api.getLocalVariableCollectionsAsync()
  const localVariables = await api.getLocalVariablesAsync()
  /**
   * CSS name → Figma variable. Every
   * local variable is indexed, so a spec that is one chunk of a larger sync aliases variables an
   * earlier chunk created.
   */
  const byCss = new Map(localVariables.map(v => [v.name.split('/').join('-'), v]))
  /**
   * CSS names of variables a dry run would create. Kept apart from byCss: reading a property a
   * Figma object doesn't have throws in the plugin sandbox, so never probe Figma objects.
   */
  const planned = new Set()
  const fonts = fontLoader(figma, warnings)
  /** Runs one write; a write Figma rejects is a warning and the sync goes on. */
  const attempt = (label, write) => {
    try {
      write()
      return true
    } catch (error) {
      warnings.push(`${label}: ${error && error.message ? error.message : String(error)}`)
      return false
    }
  }
  /** [specVariable, figmaVariable, modeIds, isNew] for pass 2. */
  const targets = []

  // Pass 1: collections, modes, variables.
  for (const specCollection of spec.collections) {
    let collection = collections.find(c => c.name === specCollection.name)
    const isNewCollection = !collection
    if (isNewCollection) {
      note('collection', specCollection.name, 'add')
      if (!dryRun) {
        collection = api.createVariableCollection(specCollection.name)
        collection.renameMode(collection.modes[0].modeId, specCollection.modes[0])
      }
    }
    if (collection) {
      if (collection.hiddenFromPublishing !== specCollection.hiddenFromPublishing) {
        if (!isNewCollection)
          note(
            'collection',
            specCollection.name,
            'update',
            `hiddenFromPublishing → ${specCollection.hiddenFromPublishing}`
          )
        if (!dryRun) collection.hiddenFromPublishing = specCollection.hiddenFromPublishing
      } else if (!isNewCollection) note('collection', specCollection.name, 'same')
    }

    /** mode name → mode id (only modes that exist after this pass). */
    const modeIds = new Map()
    specCollection.modes.forEach((mode, index) => {
      const label = `${specCollection.name} / ${mode}`
      if (!collection) {
        note('mode', label, 'add', undefined, specCollection.name)
        return
      }
      const existing = collection.modes.find(m => m.name === mode)
      if (existing) {
        modeIds.set(mode, existing.modeId)
        note(
          'mode',
          label,
          isNewCollection && index === 0 ? 'add' : 'same',
          undefined,
          specCollection.name
        )
        return
      }
      const atPosition = collection.modes[index]
      if (atPosition && !specCollection.modes.includes(atPosition.name)) {
        note('mode', label, 'update', `rename ${atPosition.name} → ${mode}`, specCollection.name)
        if (!dryRun) collection.renameMode(atPosition.modeId, mode)
        modeIds.set(mode, atPosition.modeId)
        return
      }
      note('mode', label, 'add', undefined, specCollection.name)
      if (dryRun) return
      try {
        modeIds.set(mode, collection.addMode(mode))
      } catch (error) {
        const message = error && error.message ? error.message : String(error)
        warnings.push(
          `Could not add mode "${mode}" to ${specCollection.name}: ${message}. Extra modes need a paid Figma plan.`
        )
      }
    })

    const inCollection = collection
      ? localVariables.filter(v => v.variableCollectionId === collection.id)
      : []
    const byName = new Map(inCollection.map(v => [v.name, v]))
    for (const variable of specCollection.variables) {
      const existing = byName.get(variable.name)
      if (existing && existing.resolvedType !== variable.type) {
        note(
          'variable',
          variable.name,
          'conflict',
          `type ${existing.resolvedType} in Figma, ${variable.type} in code: delete it in Figma and sync again`,
          specCollection.name
        )
        continue
      }
      if (existing) {
        byCss.set(variable.css, existing)
        targets.push([variable, existing, modeIds, false, specCollection.name])
        continue
      }
      note('variable', variable.name, 'add', undefined, specCollection.name)
      if (dryRun || !collection) {
        planned.add(variable.css)
        continue
      }
      let created
      if (
        !attempt(
          `create ${variable.name}`,
          () => (created = api.createVariable(variable.name, collection, variable.type))
        )
      )
        continue
      byCss.set(variable.css, created)
      targets.push([variable, created, modeIds, true, specCollection.name])
    }
    // A collection split over several chunks reports extras in the chunk that lists all its names.
    const specNames = specCollection.allNames
      ? new Set(specCollection.allNames)
      : specCollection.partial
        ? null
        : new Set(specCollection.variables.map(v => v.name))
    for (const variable of specNames ? inCollection : []) {
      if (specNames.has(variable.name)) continue
      note('variable', variable.name, 'extra', prune ? 'removed' : undefined, specCollection.name)
      if (prune && !dryRun) attempt(`remove ${variable.name}`, () => variable.remove())
    }
  }

  // Pass 2: values, scopes, code syntax, descriptions. Every variable exists by now (or is
  // planned), so aliases resolve whatever the order.
  for (const [variable, target, modeIds, isNew, collectionName] of targets) {
    const details = []
    for (const mode of Object.keys(variable.values)) {
      const modeId = modeIds.get(mode)
      if (!modeId) continue // the mode is missing: reported with the mode
      const want = variable.values[mode]
      const have = target.valuesByMode[modeId]
      const result = compareValue(want, have, byCss, planned)
      if (result.error) {
        warnings.push(`${variable.name} (${mode}): ${result.error}`)
        continue
      }
      if (result.same) continue
      details.push(`${mode}: ${describe(have, byCss)} → ${result.label}`)
      if (dryRun || result.write === undefined) continue
      // A font family value needs its font loaded first.
      if (
        'string' in want &&
        variable.scopes.includes('FONT_FAMILY') &&
        !(await fonts.loadFamily(want.string))
      )
        continue
      attempt(`${variable.name} (${mode})`, () => target.setValueForMode(modeId, result.write))
    }
    if (variable.type !== 'TIMING' && variable.type !== 'EASING') {
      if (sortedJoin(target.scopes || []) !== sortedJoin(variable.scopes)) {
        details.push('scopes')
        if (!dryRun) attempt(`${variable.name} scopes`, () => (target.scopes = variable.scopes))
      }
    }
    const web = `var(--${variable.css})`
    if (!target.codeSyntax || target.codeSyntax.WEB !== web) {
      details.push('code syntax')
      if (!dryRun)
        attempt(`${variable.name} code syntax`, () => target.setVariableCodeSyntax('WEB', web))
    }
    const description = variable.description || ''
    if (unescapeHtml(target.description) !== description) {
      details.push('description')
      if (!dryRun) attempt(`${variable.name} description`, () => (target.description = description))
    }
    if (isNew) continue // reported as "add" in pass 1
    note(
      'variable',
      variable.name,
      details.length ? 'update' : 'same',
      details.join('; '),
      collectionName
    )
  }

  if (styles) {
    await syncEffectStyles(spec, figma, { dryRun, prune, note })
    await syncTextStyles(spec, figma, { dryRun, prune, note, warnings, byCss, fonts, attempt })
  }

  const counts = { add: 0, update: 0, same: 0, extra: 0, conflict: 0 }
  for (const change of changes) counts[change.status]++
  return { changes, warnings, counts }
}

/** Compares a spec value with what Figma holds; `write` is the value to set when they differ. */
function compareValue(want, have, byCss, planned) {
  if ('alias' in want) {
    const target = byCss.get(want.alias)
    if (!target && planned.has(want.alias)) return { same: false, label: `→ ${want.alias} (new)` }
    if (!target) return { error: `alias target ${want.alias} not found` }
    if (want.opacity !== undefined) {
      // The adapter never emits one; writing it would need a composed color (see README).
      return { error: `alias opacity is not supported (${want.opacity}% of ${want.alias})` }
    }
    const same = have && have.type === 'VARIABLE_ALIAS' && have.id === target.id
    return { same, label: `→ ${want.alias}`, write: { type: 'VARIABLE_ALIAS', id: target.id } }
  }
  if ('color' in want) {
    const same = have && typeof have === 'object' && 'r' in have && sameColor(want.color, have)
    return { same, label: hex(want.color), write: want.color }
  }
  if ('number' in want) {
    const same = typeof have === 'number' && Math.abs(have - want.number) <= NUMBER_TOLERANCE
    return { same, label: String(want.number), write: want.number }
  }
  if ('string' in want)
    return { same: have === want.string, label: JSON.stringify(want.string), write: want.string }
  if ('easing' in want) {
    const [x1, y1, x2, y2] = want.easing
    const bezier = have && have.easingFunctionCubicBezier
    const same =
      Boolean(bezier) &&
      have.type === 'CUSTOM_CUBIC_BEZIER' &&
      [bezier.x1, bezier.y1, bezier.x2, bezier.y2].every(
        (v, i) => Math.abs(v - want.easing[i]) <= EASING_TOLERANCE
      )
    return {
      same,
      label: `cubic-bezier(${want.easing.join(', ')})`,
      write: { type: 'CUSTOM_CUBIC_BEZIER', easingFunctionCubicBezier: { x1, y1, x2, y2 } },
    }
  }
  return { error: `unknown value ${JSON.stringify(want)}` }
}

function describe(have, byCss) {
  if (have === undefined) return '∅'
  if (have && have.type === 'VARIABLE_ALIAS') {
    for (const [css, v] of byCss) if (v.id === have.id) return `→ ${css}`
    return '→ ?'
  }
  if (have && typeof have === 'object' && 'r' in have) return hex(have)
  if (have && have.easingFunctionCubicBezier) {
    const b = have.easingFunctionCubicBezier
    return `cubic-bezier(${[b.x1, b.y1, b.x2, b.y2].join(', ')})`
  }
  return JSON.stringify(have)
}

/** The style names a spec owns: extras are only reported (and pruned) under these prefixes. */
const prefixesOf = names => [
  ...new Set(names.map(name => name.split('/').slice(0, -1).join('/') + '/')),
]

async function syncEffectStyles(spec, figma, { dryRun, prune, note }) {
  const local = await figma.getLocalEffectStylesAsync()
  const byName = new Map(local.map(s => [s.name, s]))
  for (const style of spec.effectStyles) {
    const effects = style.shadows.map(s => ({
      type: s.inset ? 'INNER_SHADOW' : 'DROP_SHADOW',
      color: s.color,
      offset: { x: s.x, y: s.y },
      radius: s.blur,
      spread: s.spread,
      visible: true,
      blendMode: 'NORMAL',
    }))
    const existing = byName.get(style.name)
    if (!existing) {
      note('effectStyle', style.name, 'add')
      if (!dryRun) {
        const created = figma.createEffectStyle()
        created.name = style.name
        created.effects = effects
      }
      continue
    }
    const same =
      existing.effects.length === effects.length &&
      existing.effects.every((e, i) => {
        const w = effects[i]
        return (
          e.type === w.type &&
          Math.abs(e.offset.x - w.offset.x) <= NUMBER_TOLERANCE &&
          Math.abs(e.offset.y - w.offset.y) <= NUMBER_TOLERANCE &&
          Math.abs(e.radius - w.radius) <= NUMBER_TOLERANCE &&
          Math.abs((e.spread || 0) - w.spread) <= NUMBER_TOLERANCE &&
          sameColor(e.color, w.color)
        )
      })
    note('effectStyle', style.name, same ? 'same' : 'update', same ? undefined : 'shadows')
    if (!same && !dryRun) existing.effects = effects
  }
  const names = new Set(spec.effectStyles.map(s => s.name))
  const prefixes = prefixesOf([...names])
  for (const style of local) {
    if (names.has(style.name) || !prefixes.some(p => style.name.indexOf(p) === 0)) continue
    note('effectStyle', style.name, 'extra', prune ? 'removed' : undefined)
    if (prune && !dryRun) style.remove()
  }
}

/** Style names a weight goes by, normalized (lower case, no spaces or hyphens). */
const WEIGHT_NAMES = {
  100: ['thin', 'hairline'],
  200: ['extralight', 'ultralight'],
  300: ['light'],
  400: ['regular', 'normal', 'book', 'roman'],
  500: ['medium'],
  600: ['semibold', 'demibold'],
  700: ['bold'],
  800: ['extrabold', 'ultrabold'],
  900: ['black', 'heavy'],
}
const normalize = text => text.toLowerCase().replace(/[\s-]/g, '')

/** Font lookups and loads, each done once per family or font. Failures are warnings. */
function fontLoader(figma, warnings) {
  let available
  const loaded = new Map()
  const stylesOf = async family => {
    if (!available) available = await figma.listAvailableFontsAsync()
    return available.filter(f => f.fontName.family === family).map(f => f.fontName.style)
  }
  const load = async fontName => {
    const key = `${fontName.family}|${fontName.style}`
    if (!loaded.has(key)) {
      try {
        await figma.loadFontAsync(fontName)
        loaded.set(key, true)
      } catch (error) {
        warnings.push(
          `Font ${fontName.family} ${fontName.style} could not be loaded: ${error && error.message}`
        )
        loaded.set(key, false)
      }
    }
    return loaded.get(key)
  }
  return {
    load,
    /** The family's style for a weight (`Semi Bold` in Inter, `SemiBold` in Geist), or null. */
    async styleFor(family, weight) {
      const styles = await stylesOf(family)
      const names = WEIGHT_NAMES[weight] || WEIGHT_NAMES[400]
      return styles.find(style => names.includes(normalize(style))) || null
    },
    /** Loads some style of a family, before a font family variable gets it as a value. */
    async loadFamily(family) {
      const styles = await stylesOf(family)
      if (!styles.length) {
        warnings.push(`Font family ${family} is not available: its variable value was not set.`)
        return false
      }
      const regular = styles.find(style => WEIGHT_NAMES[400].includes(normalize(style)))
      return load({ family, style: regular || styles[0] })
    },
  }
}

async function syncTextStyles(
  spec,
  figma,
  { dryRun, prune, note, warnings, byCss, fonts, attempt }
) {
  const local = await figma.getLocalTextStylesAsync()
  const byName = new Map(local.map(s => [s.name, s]))
  for (const style of spec.textStyles) {
    const resolved = await fonts.styleFor(style.family, style.weight)
    if (!resolved) {
      warnings.push(
        `${style.name}: font ${style.family} has no style for weight ${style.weight}: skipped.`
      )
      continue
    }
    const fontName = { family: style.family, style: resolved }
    const existing = byName.get(style.name)
    const bindings = [
      ['fontFamily', style.bind.fontFamily],
      ['fontSize', style.bind.fontSize],
      ['lineHeight', style.bind.lineHeight],
    ]
    const details = []
    if (existing) {
      if (
        existing.fontName.family !== fontName.family ||
        existing.fontName.style !== fontName.style
      )
        details.push(
          `font ${existing.fontName.family} ${existing.fontName.style} → ${fontName.family} ${fontName.style}`
        )
      if (Math.abs(existing.fontSize - style.fontSize) > NUMBER_TOLERANCE) details.push('font size')
      const lh = existing.lineHeight
      if (!lh || lh.unit !== 'PIXELS' || Math.abs(lh.value - style.lineHeight) > NUMBER_TOLERANCE)
        details.push('line height')
      const ls = existing.letterSpacing
      const wantLs = style.letterSpacing || 0
      if (
        !ls ||
        (ls.unit === 'PERCENT'
          ? Math.abs(ls.value - wantLs) > NUMBER_TOLERANCE
          : ls.value !== 0 || wantLs !== 0)
      )
        details.push('letter spacing')
      for (const [field, css] of bindings) {
        const target = byCss.get(css)
        const bound = existing.boundVariables && existing.boundVariables[field]
        if (!target || !bound || bound.id !== target.id) details.push(`${field} binding`)
      }
      note('textStyle', style.name, details.length ? 'update' : 'same', details.join('; '))
      if (!details.length) continue
    } else note('textStyle', style.name, 'add')
    if (dryRun) continue
    if (!(await fonts.load(fontName))) continue
    attempt(style.name, () => {
      const target = existing || figma.createTextStyle()
      if (!existing) target.name = style.name
      target.fontName = fontName
      target.fontSize = style.fontSize
      target.lineHeight = { unit: 'PIXELS', value: style.lineHeight }
      target.letterSpacing = { unit: 'PERCENT', value: style.letterSpacing || 0 }
      for (const [field, css] of bindings) {
        const variable = byCss.get(css)
        if (variable) target.setBoundVariable(field, variable)
        else warnings.push(`${style.name}: ${field} variable ${css} is missing, left unbound`)
      }
    })
  }
  const names = new Set(spec.textStyles.map(s => s.name))
  const prefixes = prefixesOf([...names])
  for (const style of local) {
    if (names.has(style.name) || !prefixes.some(p => style.name.indexOf(p) === 0)) continue
    note('textStyle', style.name, 'extra', prune ? 'removed' : undefined)
    if (prune && !dryRun) style.remove()
  }
}
