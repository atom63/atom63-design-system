import postcss from 'postcss'
import selectorParser from 'postcss-selector-parser'

/**
 * Write the same styles so a browser matches them faster.
 *
 * Browsers index a rule by the class, attribute or tag on the element it styles, and test only the
 * elements that have it. A rule with none is tested on every element of the page, each time a style
 * is worked out. The themes are full of those: `[data-a63-theme='aqua'] :is([data-a63-brand],
 * .dark)` ends in an `:is()` list, which Chrome and Safari do not look into, and Tailwind cuts each
 * into dozens of rules, one for every `color-mix()` it adds a fallback for.
 *
 * @param {string} css Built CSS, with nesting already flattened.
 */
export function speedUpCss(css) {
  const root = postcss.parse(css)
  joinRules(root)
  root.walkRules(rule => {
    if (/keyframes$/i.test(rule.parent.name ?? '')) return
    if (!/:(?:is|where)\(/.test(rule.selector)) return
    const list = selectorParser().astSync(rule.selector)
    const split = list.nodes.flatMap(splitList)
    if (split.length > list.nodes.length) rule.selector = split.join(',')
  })
  return root.toString()
}

/**
 * Join neighbouring rules with one selector, also through the `@supports` blocks between them:
 * `s{--a:1}@supports(c){s{--a:2}}s{--b:3}` becomes `s{--a:1;--b:3}@supports(c){s{--a:2}}`.
 */
function joinRules(container) {
  /** The plain rule and the `@supports` rules of the current run, in the order they apply. */
  let run = []
  for (const node of [...container.nodes]) {
    const piece = pieceOf(node)
    if (!piece) {
      run = []
      if (node.type === 'atrule' && node.nodes && !/keyframes$/i.test(node.name)) joinRules(node)
      continue
    }
    if (run.length > 0 && run[0].rule.selector !== piece.rule.selector) run = []

    const at = run.findIndex(({ condition }) => condition === piece.condition)
    if (at === -1) {
      run.push(piece)
      continue
    }
    // The declarations move ahead of the pieces after the one they join.
    const passed = run.slice(at + 1).flatMap(({ rule }) => rule.nodes)
    if (piece.rule.nodes.every(moved => passed.every(other => canSwap(moved, other)))) {
      run[at].rule.append(piece.rule.nodes)
      node.remove()
    } else {
      run = [piece]
    }
  }
}

/** A plain rule, or a `@supports` block that holds one. Anything else ends a run. */
function pieceOf(node) {
  if (node.type === 'rule') return holdsDeclarations(node) ? { rule: node, condition: '' } : null
  if (node.type !== 'atrule' || node.name !== 'supports' || node.nodes?.length !== 1) return null
  const [rule] = node.nodes
  return rule.type === 'rule' && holdsDeclarations(rule) ? { rule, condition: node.params } : null
}

const holdsDeclarations = rule =>
  rule.nodes.length > 0 && rule.nodes.every(({ type }) => type === 'decl')

/** Two different properties, one of them custom. Two others may be a shorthand and its longhand. */
const canSwap = (a, b) => a.prop !== b.prop && (a.variable || b.variable)

/** `x :is(.a,[b]):not(y)` as `x .a:not(y)` and `x [b]:not(y)`, when nothing else can index it. */
function splitList(selector) {
  const whole = [String(selector).trim()]
  const nodes = selector.nodes
  const start = nodes.findLastIndex(({ type }) => type === 'combinator') + 1
  const last = nodes.slice(start)
  if (last.some(({ type, value }) => type !== 'pseudo' || value.startsWith('::'))) return whole

  const list = last.find(
    ({ value, nodes: { length } }) => /^:(?:is|where)$/.test(value) && length > 1
  )
  // One class or attribute each, so every branch has the weight the list gave them all.
  const indexed = list?.nodes.every(
    ({ nodes: [only, ...rest] }) => rest.length === 0 && /^(?:class|attribute)$/.test(only?.type)
  )
  if (!indexed) return whole

  return list.nodes.map(branch => {
    const copy = selector.clone()
    const alone = String(branch).trim()
    copy.nodes[start + last.indexOf(list)].replaceWith(
      selectorParser.tag({ value: list.value === ':is' ? alone : `:where(${alone})` })
    )
    return String(copy).trim()
  })
}
