/**
 * Evaluates derivation expressions (ADR 0010, Phase 2) without CSS: a renderer that is not a
 * browser computes a token's value from its tree and the values of the tokens it reads. The
 * tree shapes are listed in ./expression.mjs; colours go through the shared engine in
 * ./color.mjs.
 *
 * Values:
 * - `{ kind: 'color', L, a, b, alpha, hue? }`: oklab coordinates (see ./color.mjs);
 * - `{ kind: 'number', v, unit }`: unit '' (a plain number), 'px' (rem counts 16px), '%',
 *   'deg' or 'ms' (s counts 1000ms);
 * - `{ kind: 'keyword', v }`: a keyword that is not a colour (`none`, `normal`);
 * - `{ kind: 'gradient', type, prelude, stops: [{ color, position? }] }`: a linear, radial or
 *   repeating-linear gradient, `type` being one of those; `prelude` holds its direction, shape
 *   and centre terms as values (`to bottom`, `76% 58% at 50% -2%`), drawn on the box it paints;
 * - `{ kind: 'fontFamily', v: [names] }`: a font stack, its names in order (`Geist Mono`, `monospace`);
 * - `{ kind: 'transform', ops: [{ fn, v }] }`: a transform (`translateX`, `translateY` with a
 *   length, `scale` with a number), applied in order;
 * - `{ kind: 'shadow', layers: [{ inset, x, y, blur, spread, color }] }`: one or more shadow
 *   layers, front first; a missing blur or spread is 0px;
 * - `{ kind: 'layers', items }`: background layers, front first, each a gradient (several
 *   gradients stacked on one box, like aqua's segment gloss).
 * A gradient, transform or shadow that is an empty list is the keyword `none`.
 *
 * What a renderer would need a viewport or a font size for (vw, em), and filter lists and
 * keyword lists, throw `Unevaluable`.
 */
import {
  channelsOf,
  fromChannels,
  fromOklch,
  fromSrgb,
  mixColors,
  namedColor,
  parseHex,
  Unevaluable,
} from './color.mjs'

export { Unevaluable }

const VIEWPORT_UNITS = new Set(['vw', 'vh', 'dvh', 'svh', 'lvh', 'vmin', 'vmax', 'cqi', 'cqw'])
const FONT_UNITS = new Set(['em', 'ch', 'ex', 'lh'])

/** A number with its unit, normalised (rem → px, s → ms). */
export function number(v, unit = '') {
  if (unit === 'rem') return { kind: 'number', v: v * 16, unit: 'px' }
  if (unit === 's') return { kind: 'number', v: v * 1000, unit: 'ms' }
  if (VIEWPORT_UNITS.has(unit) || FONT_UNITS.has(unit))
    throw new Unevaluable(
      `${VIEWPORT_UNITS.has(unit) ? 'viewport' : 'font'}-relative unit ${unit}`,
      true
    )
  if (!['', 'px', '%', 'deg', 'ms'].includes(unit)) throw new Unevaluable(`unit ${unit}`)
  return { kind: 'number', v, unit }
}

/** A token's DTCG `$value` (not an alias) as a value. */
export function literal(type, value) {
  switch (type) {
    case 'color': {
      const { colorSpace, components, alpha = 1 } = value
      const parts = components.map(c => (c === 'none' ? null : c))
      if (colorSpace === 'srgb') return fromSrgb(parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, alpha)
      if (colorSpace === 'oklch') return fromOklch(parts[0] ?? 0, parts[1] ?? 0, parts[2], alpha)
      throw new Unevaluable(`colorSpace ${colorSpace}`)
    }
    case 'dimension':
    case 'duration':
      return number(value.value, value.unit)
    case 'number':
    case 'fontWeight':
      if (typeof value !== 'number') throw new Unevaluable(`a ${type} that is not a number`)
      return number(value)
    case 'gradient':
      // DTCG stops only: with no derive tree, a plain top-to-bottom linear gradient.
      if (value.length === 0) return { kind: 'keyword', v: 'none' }
      return {
        kind: 'gradient',
        type: 'linear',
        prelude: [],
        stops: value.map(stop => ({
          color: literal('color', stop.color),
          ...(stop.position === undefined ? {} : { position: number(stop.position * 100, '%') }),
        })),
      }
    case 'fontFamily': {
      const names = Array.isArray(value) ? value : [value]
      if (names.length === 0 || names.some(n => typeof n !== 'string'))
        throw new Unevaluable('a fontFamily that is not a list of names')
      return { kind: 'fontFamily', v: names }
    }
    case 'shadow': {
      const list = Array.isArray(value) ? value : [value]
      if (list.length === 0) return { kind: 'keyword', v: 'none' }
      return {
        kind: 'shadow',
        layers: list.map(layer => ({
          inset: layer.inset === true,
          x: number(layer.offsetX.value, layer.offsetX.unit),
          y: number(layer.offsetY.value, layer.offsetY.unit),
          blur: number(layer.blur.value, layer.blur.unit),
          spread: number(layer.spread.value, layer.spread.unit),
          color: literal('color', layer.color),
        })),
      }
    }
    case 'transform':
      if (value.length === 0) return { kind: 'keyword', v: 'none' }
      return {
        kind: 'transform',
        ops: value.map(operation => {
          const [[fn, argument]] = Object.entries(operation)
          if (fn === 'scale') return { fn, v: number(argument) }
          return { fn, v: number(argument.value, argument.unit) }
        }),
      }
    case 'cubicBezier':
      if (!Array.isArray(value) || value.length !== 4 || value.some(n => typeof n !== 'number'))
        throw new Unevaluable('a cubicBezier that is not four numbers')
      return { kind: 'cubicBezier', v: value.slice() }
    case 'strokeStyle':
      // DTCG's string form only (solid, dashed…); the object form (dash array) is not used.
      if (typeof value !== 'string') throw new Unevaluable('a strokeStyle that is not a keyword')
      return { kind: 'keyword', v: value }
    default:
      throw new Unevaluable(`$type ${type}`)
  }
}

function asNumber(value, what) {
  if (!value || value.kind !== 'number') throw new Unevaluable(`${what} is not a number`)
  return value
}

function asColor(value, what) {
  if (!value || value.kind !== 'color') throw new Unevaluable(`${what} is not a colour`)
  return value
}

function combine(op, x, y) {
  if (op === '*' || op === '/') {
    if (op === '*' && x.unit && y.unit) throw new Unevaluable('a unit times a unit')
    if (op === '/') {
      if (y.unit && x.unit !== y.unit) throw new Unevaluable('a unit divided by another unit')
      return number(x.v / y.v, y.unit ? '' : x.unit)
    }
    return number(x.v * y.v, x.unit || y.unit)
  }
  let unit = x.unit
  if (x.unit !== y.unit) {
    if (!x.unit && x.v === 0) unit = y.unit
    else if (!(!y.unit && y.v === 0))
      throw new Unevaluable(`${x.unit || 'a number'} ${op} ${y.unit || 'a number'}`)
  }
  return number(op === '+' ? x.v + y.v : x.v - y.v, unit)
}

const ROUNDING = { up: Math.ceil, down: Math.floor, nearest: Math.round, 'to-zero': Math.trunc }

function mathFn(name, args, run) {
  if (name === 'round') {
    let strategy = 'nearest'
    let rest = args
    if (rest[0] && typeof rest[0] === 'object' && rest[0].keyword in ROUNDING) {
      strategy = rest[0].keyword
      rest = rest.slice(1)
    }
    const a = asNumber(run(rest[0]), 'round()')
    const b = rest[1] === undefined ? number(1, a.unit) : asNumber(run(rest[1]), 'round()')
    return number(ROUNDING[strategy](a.v / b.v) * b.v, a.unit || b.unit)
  }
  const values = args.map(arg => asNumber(run(arg), `${name}()`))
  const unit = values.reduce((u, x) => x.unit || u, '')
  if (name === 'min') return number(Math.min(...values.map(x => x.v)), unit)
  if (name === 'max') return number(Math.max(...values.map(x => x.v)), unit)
  if (name === 'clamp')
    return number(Math.max(values[0].v, Math.min(values[1].v, values[2].v)), unit)
  throw new Unevaluable(`${name}()`)
}

/**
 * Evaluates a tree. `scope` supplies what the tree reads:
 * - `ref(path)`: the value of the token at a DTCG path (`color.text.primary`);
 * - `variable(name)`: the value of a custom property that is not a token (`--a63-tint`), or
 *   undefined when it is not set, so the fallback applies;
 * - `self()`: the token's own plain `$value`.
 */
export function evaluate(tree, scope, channels) {
  const run = node => evaluate(node, scope, channels)
  if (typeof tree === 'number') return number(tree)
  if ('dim' in tree) return number(tree.dim[0], tree.dim[1])
  if ('ref' in tree) return scope.ref(tree.ref)
  if ('self' in tree) return scope.self()
  if ('channel' in tree) {
    if (!channels || !(tree.channel in channels))
      throw new Unevaluable(`channel ${tree.channel} outside a relative colour`)
    return number(channels[tree.channel])
  }
  if ('keyword' in tree) {
    const color = namedColor(tree.keyword)
    return color || { kind: 'keyword', v: tree.keyword }
  }
  if ('var' in tree) {
    const value = scope.variable(tree.var)
    if (value !== undefined) return value
    if (tree.fallback === undefined) throw new Unevaluable(`${tree.var} is not set`)
    return run(tree.fallback)
  }
  if ('calc' in tree) return run(tree.calc)
  if ('op' in tree) {
    const [x, y] = tree.args.map(arg => asNumber(run(arg), `an operand of ${tree.op}`))
    return combine(tree.op, x, y)
  }
  if ('fn' in tree) return mathFn(tree.fn, tree.args, run)
  if ('hex' in tree) return parseHex(tree.hex)
  if ('rgb' in tree) {
    const [r, g, b] = tree.rgb.map(c => {
      const n = asNumber(run(c), 'an rgb() channel')
      return n.unit === '%' ? n.v / 100 : n.v / 255
    })
    const alpha = tree.alpha === undefined ? 1 : alphaOf(run(tree.alpha))
    return fromSrgb(r, g, b, alpha)
  }
  if ('mix' in tree) {
    const { space, stops } = tree.mix
    const [s1, s2] = stops.map(({ color, weight }) => ({
      color: asColor(run(color), 'a color-mix() colour'),
      p: weight === undefined ? null : percent(run(weight)),
    }))
    return mixColors(space, s1.color, s1.p, s2.color, s2.p)
  }
  if ('relative' in tree) {
    const { space, from, channels: parts, alpha } = tree.relative
    const own = channelsOf(space, asColor(run(from), 'a relative colour origin'))
    const [x, y, z] = parts.map(part => {
      const n = asNumber(evaluate(part, scope, own), 'a channel')
      return n.unit === '%' ? n.v / 100 : n.v
    })
    const a = alpha === undefined ? own.alpha : alphaOf(evaluate(alpha, scope, own))
    return fromChannels(space, x, y, z, a)
  }
  if ('gradient' in tree) {
    const { kind, prelude = [], stops } = tree.gradient
    return {
      kind: 'gradient',
      type: kind,
      prelude: prelude.map(run),
      stops: stops.map(({ color, position }) => ({
        color: asColor(run(color), 'a gradient stop'),
        ...(position === undefined ? {} : { position: asNumber(run(position), 'a stop position') }),
      })),
    }
  }
  if ('shadow' in tree) {
    const { inset = false, x, y, blur, spread, color } = tree.shadow
    const length = (node, what) => {
      if (node === undefined) return number(0, 'px')
      const n = asNumber(run(node), what)
      if (n.unit !== 'px' && !(n.unit === '' && n.v === 0))
        throw new Unevaluable(`${what} in ${n.unit}`)
      return number(n.v, 'px')
    }
    return {
      kind: 'shadow',
      layers: [
        {
          inset,
          x: length(x, 'a shadow offset'),
          y: length(y, 'a shadow offset'),
          blur: length(blur, 'a shadow blur'),
          spread: length(spread, 'a shadow spread'),
          color: asColor(run(color), 'a shadow colour'),
        },
      ],
    }
  }
  if ('list' in tree) return layered(tree.list.map(run))
  if ('seq' in tree) throw new Unevaluable('a seq')
  throw new Unevaluable(`node ${JSON.stringify(tree)}`)
}

/**
 * A comma list as one value: shadow layers (a token read in the list adds its own layers, and
 * `none` adds none), or background layers that are all gradients.
 */
function layered(items) {
  const kept = items.filter(item => !(item.kind === 'keyword' && item.v === 'none'))
  if (kept.every(item => item.kind === 'shadow')) {
    if (kept.length === 0) return { kind: 'keyword', v: 'none' }
    return { kind: 'shadow', layers: kept.flatMap(item => item.layers) }
  }
  if (items.every(item => item.kind === 'gradient' || item.kind === 'layers'))
    return {
      kind: 'layers',
      items: items.flatMap(item => (item.kind === 'layers' ? item.items : [item])),
    }
  throw new Unevaluable('a list that is neither shadows nor gradients')
}

function percent(value) {
  const n = asNumber(value, 'a color-mix() weight')
  if (n.unit !== '%') throw new Unevaluable('a color-mix() weight that is not a percentage')
  return n.v
}

function alphaOf(value) {
  const n = asNumber(value, 'alpha')
  return n.unit === '%' ? n.v / 100 : n.v
}

const round = (v, places) => {
  const f = 10 ** places
  const r = Math.round(v * f) / f
  return Object.is(r, -0) ? 0 : r
}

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
  'math',
  'emoji',
  'fangsong',
])

/** A family name as CSS serialises it: generic families bare, a name with a space quoted. */
function familyName(name) {
  if (GENERIC_FAMILIES.has(name) || /^[A-Za-z_-][\w-]*$/.test(name)) return name
  return `"${name.replaceAll('"', '\\"')}"`
}

/** A value as CSS text, with colours in oklch: what the evaluated tables store. */
export function format(value) {
  if (value.kind === 'number') return `${round(value.v, 4)}${value.unit}`
  if (value.kind === 'keyword') return value.v
  if (value.kind === 'cubicBezier')
    return `cubic-bezier(${value.v.map(n => round(n, 4)).join(', ')})`
  if (value.kind === 'gradient') {
    const stops = value.stops.map(({ color, position }) =>
      position === undefined ? format(color) : `${format(color)} ${format(position)}`
    )
    if (value.prelude.length > 0) stops.unshift(value.prelude.map(format).join(' '))
    return `${value.type}-gradient(${stops.join(', ')})`
  }
  if (value.kind === 'fontFamily') return value.v.map(familyName).join(', ')
  if (value.kind === 'transform') return value.ops.map(op => `${op.fn}(${format(op.v)})`).join(' ')
  if (value.kind === 'layers') return value.items.map(format).join(', ')
  if (value.kind === 'shadow')
    return value.layers
      .map(({ inset, x, y, blur, spread, color }) =>
        [...(inset ? ['inset'] : []), ...[x, y, blur, spread].map(format), format(color)].join(' ')
      )
      .join(', ')
  const C = Math.hypot(value.a, value.b)
  let H = value.hue !== undefined && value.hue !== null ? value.hue : null
  if (H === null && C > 1e-4) {
    H = (Math.atan2(value.b, value.a) * 180) / Math.PI
    if (H < 0) H += 360
  }
  const channels = [round(value.L, 4), round(C, 4), H === null || C <= 1e-4 ? 'none' : round(H, 2)]
  const alpha = round(value.alpha, 4)
  return `oklch(${channels.join(' ')}${alpha === 1 ? '' : ` / ${alpha}`})`
}
