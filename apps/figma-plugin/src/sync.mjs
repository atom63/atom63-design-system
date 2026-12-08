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
  /** CSS name → Figma variable, or { planned: true, type } for one a dry run would create. */
  const byCss = new Map()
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
        byCss.set(variable.css, { planned: true, type: variable.type })
        continue
      }
      const created = api.createVariable(variable.name, collection, variable.type)
      byCss.set(variable.css, created)
      targets.push([variable, created, modeIds, true, specCollection.name])
    }
    const specNames = new Set(specCollection.variables.map(v => v.name))
    for (const variable of inCollection) {
      if (specNames.has(variable.name)) continue
      note('variable', variable.name, 'extra', prune ? 'removed' : undefined, specCollection.name)
      if (prune && !dryRun) variable.remove()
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
      const result = compareValue(want, have, byCss)
      if (result.error) {
        warnings.push(`${variable.name} (${mode}): ${result.error}`)
        continue
      }
      if (result.same) continue
      details.push(`${mode}: ${describe(have, byCss)} → ${result.label}`)
      if (!dryRun && result.write !== undefined) target.setValueForMode(modeId, result.write)
    }
    if (variable.type !== 'TIMING' && variable.type !== 'EASING') {
      if (sortedJoin(target.scopes || []) !== sortedJoin(variable.scopes)) {
        details.push('scopes')
        if (!dryRun) target.scopes = variable.scopes
      }
    }
    const web = `var(--${variable.css})`
    if (!target.codeSyntax || target.codeSyntax.WEB !== web) {
      details.push('code syntax')
      if (!dryRun) target.setVariableCodeSyntax('WEB', web)
    }
    const description = variable.description || ''
    if (unescapeHtml(target.description) !== description) {
      details.push('description')
      if (!dryRun) target.description = description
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
    await syncTextStyles(spec, figma, { dryRun, prune, note, warnings, byCss })
  }

  const counts = { add: 0, update: 0, same: 0, extra: 0, conflict: 0 }
  for (const change of changes) counts[change.status]++
  return { changes, warnings, counts }
}

/** Compares a spec value with what Figma holds; `write` is the value to set when they differ. */
function compareValue(want, have, byCss) {
  if ('alias' in want) {
    const target = byCss.get(want.alias)
    if (!target) return { error: `alias target ${want.alias} not found` }
    if (target.planned) return { same: false, label: `→ ${want.alias} (new)` }
    const same = have && have.type === 'VARIABLE_ALIAS' && have.id === target.id
    if (want.opacity !== undefined) {
      // Figma aliases carry no opacity; the adapter never emits one (see README).
      return { error: `alias opacity is not supported (${want.opacity}% of ${want.alias})` }
    }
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

async function syncTextStyles(spec, figma, { dryRun, prune, note, warnings, byCss }) {
  const local = await figma.getLocalTextStylesAsync()
  const byName = new Map(local.map(s => [s.name, s]))
  /** "family|style" → loaded? */
  const fonts = new Map()
  const load = async fontName => {
    const key = `${fontName.family}|${fontName.style}`
    if (!fonts.has(key)) {
      try {
        await figma.loadFontAsync(fontName)
        fonts.set(key, true)
      } catch (error) {
        warnings.push(
          `Font ${fontName.family} ${fontName.style} is not available: text styles using it were skipped.`
        )
        fonts.set(key, false)
      }
    }
    return fonts.get(key)
  }
  for (const style of spec.textStyles) {
    const fontName = { family: style.family, style: style.style }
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
        if (!target || target.planned || !bound || bound.id !== target.id)
          details.push(`${field} binding`)
      }
      note('textStyle', style.name, details.length ? 'update' : 'same', details.join('; '))
      if (!details.length) continue
    } else note('textStyle', style.name, 'add')
    if (dryRun) continue
    if (!(await load(fontName))) continue
    const target = existing || figma.createTextStyle()
    if (!existing) target.name = style.name
    target.fontName = fontName
    target.fontSize = style.fontSize
    target.lineHeight = { unit: 'PIXELS', value: style.lineHeight }
    target.letterSpacing = { unit: 'PERCENT', value: style.letterSpacing || 0 }
    for (const [field, css] of bindings) {
      const variable = byCss.get(css)
      if (variable && !variable.planned) target.setBoundVariable(field, variable)
      else warnings.push(`${style.name}: ${field} variable ${css} is missing, left unbound`)
    }
  }
  const names = new Set(spec.textStyles.map(s => s.name))
  const prefixes = prefixesOf([...names])
  for (const style of local) {
    if (names.has(style.name) || !prefixes.some(p => style.name.indexOf(p) === 0)) continue
    note('textStyle', style.name, 'extra', prune ? 'removed' : undefined)
    if (prune && !dryRun) style.remove()
  }
}
