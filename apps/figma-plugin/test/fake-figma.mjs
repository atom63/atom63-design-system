/**
 * A small in-memory stand-in for the parts of the Figma plugin API the engine uses, with the
 * traps that matter: new collections start with one mode named `Mode 1`, `addMode` fails past
 * a mode limit, descriptions read back HTML-escaped, scopes can't be set on TIMING / EASING,
 * text style writes need the font loaded. `writes` counts every mutating call.
 */
/** Scopes Figma accepts per type (ALL_SCOPES aside). */
const SCOPES = {
  COLOR: ['ALL_FILLS', 'FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL', 'STROKE_COLOR', 'EFFECT_COLOR'],
  FLOAT: [
    'TEXT_CONTENT',
    'CORNER_RADIUS',
    'WIDTH_HEIGHT',
    'GAP',
    'STROKE_FLOAT',
    'EFFECT_FLOAT',
    'OPACITY',
    'FONT_WEIGHT',
    'FONT_SIZE',
    'LINE_HEIGHT',
    'LETTER_SPACING',
    'PARAGRAPH_SPACING',
    'PARAGRAPH_INDENT',
  ],
  STRING: ['TEXT_CONTENT', 'FONT_FAMILY', 'FONT_STYLE'],
}

/** Checks a raw value against a variable type, as Figma does. */
function checkValue(type, value) {
  const unit = v => typeof v === 'number' && v >= 0 && v <= 1
  const ok = {
    COLOR: () => value && ['r', 'g', 'b', 'a'].every(k => unit(value[k])),
    FLOAT: () => typeof value === 'number' && Number.isFinite(value),
    TIMING: () => typeof value === 'number' && value >= 0,
    STRING: () => typeof value === 'string',
    EASING: () =>
      value &&
      value.type === 'CUSTOM_CUBIC_BEZIER' &&
      value.easingFunctionCubicBezier &&
      ['x1', 'y1', 'x2', 'y2'].every(k => typeof value.easingFunctionCubicBezier[k] === 'number'),
  }[type]
  if (!ok()) throw new Error(`invalid ${type} value ${JSON.stringify(value)}`)
}

/**
 * Wraps a fake Figma object so reading a property it doesn't have throws, as in the plugin
 * sandbox ("no such property planned on variable"). Properties defined later still count.
 */
function strict(object, kind) {
  return new Proxy(object, {
    get(target, key, receiver) {
      if (typeof key === 'symbol' || key in target) return Reflect.get(target, key, receiver)
      throw new TypeError(`${String(key)}: no such property ${String(key)} on ${kind}`)
    },
  })
}

/** `fonts`: family → available styles. */
export function fakeFigma({
  modeLimit = Infinity,
  fonts = {
    Geist: ['Regular', 'Medium', 'SemiBold', 'Bold'],
    'Geist Mono': ['Regular'],
    Brawler: ['Regular'],
    Doto: ['Regular'],
  },
} = {}) {
  let nextId = 1
  const id = prefix => `${prefix}:${nextId++}`
  const collections = []
  const variables = []
  const effectStyles = []
  const textStyles = []
  const loaded = new Set()
  const state = { writes: 0 }
  const write = () => state.writes++
  const escape = text =>
    text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  const makeCollection = name => {
    const collection = strict(
      {
        id: id('VariableCollectionId'),
        name,
        hiddenFromPublishing: false,
        modes: [{ modeId: id('mode'), name: 'Mode 1' }],
        get defaultModeId() {
          return this.modes[0].modeId
        },
        renameMode(modeId, newName) {
          write()
          this.modes.find(m => m.modeId === modeId).name = newName
        },
        addMode(modeName) {
          write()
          if (this.modes.length >= modeLimit)
            throw new Error(`in addMode: Limited to ${modeLimit} modes only`)
          const modeId = id('mode')
          this.modes.push({ modeId, name: modeName })
          return modeId
        },
      },
      'collection'
    )
    let hidden = false
    Object.defineProperty(collection, 'hiddenFromPublishing', {
      get: () => hidden,
      set: value => {
        write()
        hidden = value
      },
    })
    return collection
  }

  const makeVariable = (name, collection, type) => {
    let description = ''
    let scopes = ['ALL_SCOPES']
    const variable = strict(
      {
        id: id('VariableID'),
        name,
        variableCollectionId: collection.id,
        resolvedType: type,
        valuesByMode: {},
        codeSyntax: {},
        setValueForMode(modeId, value) {
          write()
          if (!collection.modes.some(m => m.modeId === modeId)) throw new Error('unknown mode')
          if (value && value.type === 'VARIABLE_ALIAS') {
            const target = variables.find(v => v.id === value.id)
            if (!target) throw new Error('alias to a missing variable')
            if (target.resolvedType !== type) throw new Error('alias of another type')
          } else checkValue(type, value)
          if (
            type === 'STRING' &&
            this.scopes.includes('FONT_FAMILY') &&
            !loaded.has(`family:${value}`)
          )
            throw new Error(`Cannot set a font family value before loading ${value}`)
          this.valuesByMode[modeId] =
            value && typeof value === 'object' ? JSON.parse(JSON.stringify(value)) : value
        },
        setVariableCodeSyntax(platform, value) {
          write()
          this.codeSyntax = { ...this.codeSyntax, [platform]: value }
        },
        remove() {
          write()
          variables.splice(variables.indexOf(variable), 1)
        },
      },
      'variable'
    )
    Object.defineProperty(variable, 'description', {
      get: () => escape(description),
      set: value => {
        write()
        description = value
      },
    })
    Object.defineProperty(variable, 'scopes', {
      get: () => scopes.slice(),
      set: value => {
        write()
        if (type === 'TIMING' || type === 'EASING')
          throw new Error(`Cannot set scopes on a ${type} variable`)
        for (const scope of value)
          if (scope !== 'ALL_SCOPES' && !SCOPES[type].includes(scope))
            throw new Error(`scope ${scope} on ${type}`)
        scopes = value.slice()
      },
    })
    if (type === 'TIMING' || type === 'EASING') scopes = []
    return variable
  }

  const makeStyle = (list, extra) => {
    const style = strict(
      {
        id: id('S'),
        name: '',
        remove() {
          write()
          list.splice(list.indexOf(style), 1)
        },
        ...extra,
      },
      'style'
    )
    list.push(style)
    return style
  }

  const shared = new Map()
  const figma = {
    root: {
      getSharedPluginData: (ns, key) => shared.get(`${ns}/${key}`) ?? '',
      setSharedPluginData: (ns, key, value) => {
        write()
        shared.set(`${ns}/${key}`, value)
      },
    },
    base64Decode: text => new Uint8Array(Buffer.from(text, 'base64')),
    variables: {
      async getLocalVariableCollectionsAsync() {
        return collections.slice()
      },
      async getLocalVariablesAsync() {
        return variables.slice()
      },
      setBoundVariableForPaint(paint, field, variable) {
        if (field !== 'color' || variable.resolvedType !== 'COLOR') throw new Error('bad binding')
        return {
          ...paint,
          boundVariables: { color: { type: 'VARIABLE_ALIAS', id: variable.id } },
        }
      },
      createVariableCollection(name) {
        write()
        const collection = makeCollection(name)
        collections.push(collection)
        return collection
      },
      createVariable(name, collection, type) {
        write()
        if (variables.some(v => v.variableCollectionId === collection.id && v.name === name))
          throw new Error('duplicate variable name')
        const variable = makeVariable(name, collection, type)
        variables.push(variable)
        return variable
      },
    },
    async getLocalEffectStylesAsync() {
      return effectStyles.slice()
    },
    async getLocalTextStylesAsync() {
      return textStyles.slice()
    },
    createEffectStyle() {
      write()
      const style = makeStyle(effectStyles, {})
      let effects = []
      Object.defineProperty(style, 'effects', {
        get: () => effects,
        set: value => {
          write()
          effects = JSON.parse(JSON.stringify(value))
        },
      })
      return style
    },
    createTextStyle() {
      write()
      const style = makeStyle(textStyles, { boundVariables: {} })
      const guard = field => {
        if (!loaded.has(`${style.fontName.family}|${style.fontName.style}`))
          throw new Error(`Cannot write ${field} with unloaded font`)
      }
      let fontName = { family: 'Inter', style: 'Regular' }
      loaded.add('Inter|Regular')
      const fields = {
        fontSize: 12,
        lineHeight: { unit: 'AUTO' },
        letterSpacing: { unit: 'PERCENT', value: 0 },
      }
      Object.defineProperty(style, 'fontName', {
        get: () => fontName,
        set: value => {
          write()
          if (!loaded.has(`${value.family}|${value.style}`)) throw new Error('font not loaded')
          fontName = value
        },
      })
      for (const field of Object.keys(fields)) {
        Object.defineProperty(style, field, {
          get: () => fields[field],
          set: value => {
            write()
            guard(field)
            fields[field] = value
          },
        })
      }
      style.setBoundVariable = (field, variable) => {
        write()
        guard(field)
        style.boundVariables = {
          ...style.boundVariables,
          [field]: { type: 'VARIABLE_ALIAS', id: variable.id },
        }
      }
      return style
    },
    async loadFontAsync(fontName) {
      if (!(fonts[fontName.family] || []).includes(fontName.style))
        throw new Error(`font ${fontName.family} ${fontName.style} not found`)
      loaded.add(`${fontName.family}|${fontName.style}`)
      loaded.add(`family:${fontName.family}`)
    },
    async listAvailableFontsAsync() {
      return Object.keys(fonts).flatMap(family =>
        fonts[family].map(style => ({ fontName: { family, style } }))
      )
    },
  }
  return { figma, state, collections, variables, effectStyles, textStyles }
}
