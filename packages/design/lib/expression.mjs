/**
 * Derivation expressions (ADR 0010, Phase 2): how a token's value is computed
 * from other tokens, as a JSON tree instead of a CSS string. A renderer reads
 * the tree; the web renderer prints it back to CSS with `print`. `parse` reads
 * the CSS form, for migrating sources and for tests.
 *
 * Nodes (schema: ../schema/expression.schema.json):
 * - a JSON number: a unitless number (`0.2`);
 * - `{ dim: [n, unit] }`: a dimension or percentage (`1.5rem`, `40%`, `135deg`);
 * - `{ ref: "a.b" }`: another token (`{a.b}`, printed as `var(--a-b)` in CSS);
 * - `{ self: true }`: the token's own plain value (`{$value}`);
 * - `{ keyword: "transparent" }`: a CSS keyword (`transparent`, `white`, `up`);
 * - `{ channel: "l" }`: a channel of the origin colour in a relative colour;
 * - `{ var: "--name", fallback? }`: a runtime custom property that is not a token;
 * - `{ calc: e }`, `{ op: "+" | "-" | "*" | "/", args: [a, b] }`: arithmetic;
 * - `{ fn: "clamp" | "min" | "max" | "round", args }`: CSS math functions; the filter
 *   functions (`blur`, `brightness`, `contrast`, `saturate`, `drop-shadow` with one shadow);
 * - `{ mix: { space, stops: [{ color, weight? }, { color, weight? }] } }`: color-mix();
 * - `{ relative: { space, from, channels: [a, b, c], alpha? } }`: relative colour syntax;
 * - `{ rgb: [r, g, b], alpha? }`: a literal sRGB colour;
 * - `{ hex: "#0000" }`: a literal hex colour;
 * - `{ gradient: { kind, prelude?, stops: [{ color, position? }] } }`: a linear, radial or
 *   repeating-linear gradient; `prelude` is its direction, shape or position terms;
 * - `{ shadow: { inset?, x, y, blur?, spread?, color } }`: one box-shadow layer;
 * - `{ seq: [a, b] }`: terms separated by spaces (`saturate(1.8) blur(…)`);
 * - `{ list: [a, b] }`: items separated by commas (shadow layers, background layers).
 */

const MATH_FNS = new Set(['clamp', 'min', 'max', 'round'])
const FILTER_FNS = new Set(['blur', 'brightness', 'contrast', 'saturate'])
const GRADIENTS = new Set(['linear-gradient', 'radial-gradient', 'repeating-linear-gradient'])
const CHANNELS = { oklch: ['l', 'c', 'h', 'alpha'], oklab: ['l', 'a', 'b', 'alpha'] }
const PRECEDENCE = { '+': 1, '-': 1, '*': 2, '/': 2 }

// --- tokenizer --------------------------------------------------------------

function tokenize(source) {
  const tokens = []
  let i = 0
  const at = () => source[i]
  while (i < source.length) {
    const c = at()
    if (/\s/.test(c)) {
      i++
      continue
    }
    if (c === '{') {
      const end = source.indexOf('}', i)
      if (end === -1) throw new SyntaxError(`Unclosed {reference} in ${source}`)
      tokens.push({ t: 'ref', v: source.slice(i + 1, end) })
      i = end + 1
      continue
    }
    if (c === '#') {
      const m = /^#[0-9a-f]+/i.exec(source.slice(i))
      tokens.push({ t: 'hex', v: m[0] })
      i += m[0].length
      continue
    }
    if ('(),/*+'.includes(c)) {
      tokens.push({ t: 'punct', v: c })
      i++
      continue
    }
    const prev = source[i - 1]
    const signed =
      c === '-' && /[\d.]/.test(source[i + 1] ?? '') && (i === 0 || /[\s(,]/.test(prev))
    if (/[\d.]/.test(c) || signed) {
      const m = /^-?(?:\d+\.?\d*|\.\d+)([a-z%]*)/i.exec(source.slice(i))
      const number = Number(m[0].slice(0, m[0].length - m[1].length))
      tokens.push(m[1] ? { t: 'dim', v: [number, m[1]] } : { t: 'num', v: number })
      i += m[0].length
      continue
    }
    if (c === '-' && /\s/.test(source[i + 1] ?? '')) {
      tokens.push({ t: 'punct', v: '-' })
      i++
      continue
    }
    const m = /^-{0,2}[a-z_][\w-]*/i.exec(source.slice(i))
    if (!m) throw new SyntaxError(`Unexpected "${c}" in ${source}`)
    i += m[0].length
    if (at() === '(') {
      i++
      tokens.push({ t: 'fn', v: m[0] })
    } else tokens.push({ t: 'ident', v: m[0] })
  }
  return tokens
}

// --- generic parse: comma lists of space lists ------------------------------

function parseGeneric(tokens) {
  let p = 0
  function commaList(closing) {
    const lists = [[]]
    while (p < tokens.length) {
      const token = tokens[p]
      if (token.t === 'punct' && token.v === ')') {
        if (!closing) throw new SyntaxError('Unbalanced )')
        p++
        return lists
      }
      p++
      if (token.t === 'punct' && token.v === ',') lists.push([])
      else if (token.t === 'fn')
        lists.at(-1).push({ t: 'call', name: token.v, args: commaList(true) })
      else if (token.t === 'punct' && token.v === '(')
        lists.at(-1).push({ t: 'group', args: commaList(true) })
      else lists.at(-1).push(token)
    }
    if (closing) throw new SyntaxError('Unclosed (')
    return lists
  }
  return commaList(false)
}

// --- typing: generic terms to expression nodes ------------------------------

const isOp = term => term.t === 'punct' && term.v in PRECEDENCE

function leaf(term, channels) {
  switch (term.t) {
    case 'num':
      return term.v
    case 'dim':
      return { dim: term.v }
    case 'hex':
      return { hex: term.v }
    case 'ref':
      return term.v === '$value' ? { self: true } : { ref: term.v }
    case 'ident':
      return channels?.includes(term.v) ? { channel: term.v } : { keyword: term.v }
    case 'group':
      return math(single(term.args), channels)
    case 'call':
      return call(term, channels)
    default:
      throw new SyntaxError(`Unexpected ${term.t} ${JSON.stringify(term.v)}`)
  }
}

function single(lists) {
  if (lists.length !== 1) throw new SyntaxError('Expected one argument')
  return lists[0]
}

/** A space list as arithmetic: `a * b + c`, with * and / binding tighter. */
function math(terms, channels) {
  if (terms.length === 1) return leaf(terms[0], channels)
  const operands = [leaf(terms[0], channels)]
  const operators = []
  for (let i = 1; i < terms.length; i += 2) {
    if (!isOp(terms[i]))
      throw new SyntaxError(`Expected an operator, got ${JSON.stringify(terms[i])}`)
    if (i + 1 >= terms.length) throw new SyntaxError(`Missing an operand after ${terms[i].v}`)
    operators.push(terms[i].v)
    operands.push(leaf(terms[i + 1], channels))
  }
  // Fold * and / first, then + and -, left to right.
  for (const level of [2, 1]) {
    for (let i = 0; i < operators.length;) {
      if (PRECEDENCE[operators[i]] === level) {
        operands.splice(i, 2, { op: operators[i], args: [operands[i], operands[i + 1]] })
        operators.splice(i, 1)
      } else i++
    }
  }
  return operands[0]
}

function call(term, channels) {
  const { name, args } = term
  if (name === 'calc') return { calc: math(single(args), channels) }
  if (MATH_FNS.has(name) || FILTER_FNS.has(name))
    return { fn: name, args: args.map(list => math(list, channels)) }
  // drop-shadow() takes one shadow layer, not arithmetic.
  if (name === 'drop-shadow') return { fn: name, args: [item(single(args))] }
  if (name === 'var') {
    const [[{ v: variable }], fallback] = args
    return fallback ? { var: variable, fallback: value([fallback]) } : { var: variable }
  }
  if (name === 'color-mix') {
    const [[inWord, space], ...stops] = args
    if (inWord.v !== 'in' || stops.length !== 2) throw new SyntaxError('Bad color-mix()')
    return {
      mix: {
        space: space.v,
        stops: stops.map(([color, weight]) =>
          weight ? { color: leaf(color), weight: leaf(weight) } : { color: leaf(color) }
        ),
      },
    }
  }
  if (name in CHANNELS && single(args)[0]?.v === 'from') {
    const [, from, ...rest] = single(args)
    const own = CHANNELS[name]
    const slash = rest.findIndex(t => t.t === 'punct' && t.v === '/')
    const parts = slash === -1 ? rest : rest.slice(0, slash)
    if (parts.length !== 3) throw new SyntaxError(`Expected three channels in ${name}()`)
    const relative = { space: name, from: leaf(from), channels: parts.map(t => leaf(t, own)) }
    if (slash !== -1) relative.alpha = math(rest.slice(slash + 1), own)
    return { relative }
  }
  if (name === 'rgb') {
    const list = single(args)
    const slash = list.findIndex(t => t.t === 'punct' && t.v === '/')
    const channels = (slash === -1 ? list : list.slice(0, slash)).map(t => leaf(t))
    return slash === -1 ? { rgb: channels } : { rgb: channels, alpha: leaf(list[slash + 1]) }
  }
  if (GRADIENTS.has(name)) {
    const isStop = list => list.length <= 2 && isColor(list[0])
    const [first, ...rest] = args
    const prelude = isStop(first) ? undefined : first.map(t => leaf(t))
    const stops = (prelude ? rest : args).map(([color, position, ...extra]) => {
      if (extra.length) throw new SyntaxError(`Too many values in a ${name}() stop`)
      return position ? { color: leaf(color), position: leaf(position) } : { color: leaf(color) }
    })
    return {
      gradient: { kind: name.replace(/-gradient$/, ''), ...(prelude ? { prelude } : {}), stops },
    }
  }
  throw new SyntaxError(`Unsupported function ${name}()`)
}

const isLength = term => term.t === 'dim' || (term.t === 'num' && term.v === 0)
const COLOR_KEYWORDS = new Set(['transparent', 'black', 'white', 'currentColor'])
const isColor = term =>
  term.t === 'ref' ||
  term.t === 'hex' ||
  (term.t === 'ident' && COLOR_KEYWORDS.has(term.v)) ||
  (term.t === 'call' && ['color-mix', 'rgb', 'oklch', 'oklab', 'var'].includes(term.name))

/** One shadow layer: `[inset] x y [blur [spread]] color`, or null when the list is not one. */
function shadowLayer(list) {
  const isInset = term => term?.t === 'ident' && term.v === 'inset'
  // CSS takes `inset` first or last; the tree has no order, and prints it first.
  const inset = isInset(list[0]) || isInset(list.at(-1))
  const rest = isInset(list[0]) ? list.slice(1) : isInset(list.at(-1)) ? list.slice(0, -1) : list
  const lengths = rest.slice(0, -1)
  if (lengths.length < 2 || lengths.length > 4 || !lengths.every(isLength) || !isColor(rest.at(-1)))
    return null
  const [x, y, blur, spread] = lengths.map(t => leaf(t))
  return {
    shadow: {
      ...(inset ? { inset: true } : {}),
      x,
      y,
      ...(blur === undefined ? {} : { blur }),
      ...(spread === undefined ? {} : { spread }),
      color: leaf(rest.at(-1)),
    },
  }
}

/** One item of a value: a shadow layer, arithmetic, one term, or a space-separated sequence. */
function item(list) {
  const shadow = shadowLayer(list)
  if (shadow) return shadow
  if (list.length === 1) return leaf(list[0])
  if (list.some(isOp)) return math(list)
  return { seq: list.map(t => leaf(t)) }
}

/** A whole value: a comma-separated list of items, or one item. */
function value(lists) {
  return lists.length === 1 ? item(lists[0]) : { list: lists.map(item) }
}

/** Parses the CSS form of a derivation, with `{a.b}` references, into a tree. */
export function parse(source) {
  if (typeof source !== 'string') throw new TypeError('parse() takes a CSS string')
  return value(parseGeneric(tokenize(source)))
}

// --- printing ---------------------------------------------------------------

const number = n => String(n)

function printMath(node, parent) {
  if (node && typeof node === 'object' && 'op' in node) {
    const [a, b] = node.args
    const text = `${printMath(a, node.op)} ${node.op} ${printMath(b, node.op, true)}`
    const outer = parent ? PRECEDENCE[parent] : 0
    const own = PRECEDENCE[node.op]
    return own < outer ? `(${text})` : text
  }
  return print(node)
}

/**
 * Prints a tree as CSS, with `{a.b}` for references and `{$value}` for the
 * token's own value, the form the token build expands.
 */
export function print(node) {
  if (typeof node === 'number') return number(node)
  if (node === null || typeof node !== 'object') throw new TypeError(`Not an expression: ${node}`)
  if ('dim' in node) return `${number(node.dim[0])}${node.dim[1]}`
  if ('ref' in node) return `{${node.ref}}`
  if ('self' in node) return '{$value}'
  if ('keyword' in node) return node.keyword
  if ('channel' in node) return node.channel
  if ('var' in node)
    return node.fallback === undefined
      ? `var(${node.var})`
      : `var(${node.var}, ${print(node.fallback)})`
  if ('calc' in node) return `calc(${printMath(node.calc)})`
  if ('op' in node) return printMath(node)
  if ('fn' in node) return `${node.fn}(${node.args.map(arg => printMath(arg)).join(', ')})`
  if ('mix' in node) {
    const stops = node.mix.stops.map(({ color, weight }) =>
      weight === undefined ? print(color) : `${print(color)} ${print(weight)}`
    )
    return `color-mix(in ${node.mix.space}, ${stops.join(', ')})`
  }
  if ('relative' in node) {
    const { space, from, channels, alpha } = node.relative
    const body = [print(from), ...channels.map(c => printMath(c))].join(' ')
    return `${space}(from ${body}${alpha === undefined ? '' : ` / ${printMath(alpha)}`})`
  }
  if ('rgb' in node) {
    const body = node.rgb.map(print).join(' ')
    return `rgb(${body}${node.alpha === undefined ? '' : ` / ${print(node.alpha)}`})`
  }
  if ('hex' in node) return node.hex
  if ('gradient' in node) {
    const { kind, prelude, stops } = node.gradient
    const parts = stops.map(({ color, position }) =>
      position === undefined ? print(color) : `${print(color)} ${print(position)}`
    )
    if (prelude) parts.unshift(prelude.map(print).join(' '))
    return `${kind}-gradient(${parts.join(', ')})`
  }
  if ('shadow' in node) {
    const { inset, x, y, blur, spread, color } = node.shadow
    const lengths = [
      x,
      y,
      ...(blur === undefined ? [] : [blur]),
      ...(spread === undefined ? [] : [spread]),
    ]
    return [...(inset ? ['inset'] : []), ...lengths.map(print), print(color)].join(' ')
  }
  if ('seq' in node) return node.seq.map(print).join(' ')
  if ('list' in node) return node.list.map(print).join(', ')
  throw new TypeError(`Unknown expression node: ${JSON.stringify(node)}`)
}

/** The CSS form with the spaces `print` writes, for comparing a source string with its tree. */
export function canonical(source) {
  return source.replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim()
}

/** The token paths a tree reads, in order, without repeats (`{ self }` is not one). */
export function references(node) {
  const found = new Set()
  const visit = value => {
    if (value === null || typeof value !== 'object') return
    if (Array.isArray(value)) return value.forEach(visit)
    if (typeof value.ref === 'string') found.add(value.ref)
    Object.values(value).forEach(visit)
  }
  visit(node)
  return [...found]
}
