import postcss from 'postcss'
import selectorParser from 'postcss-selector-parser'

/** A component's class name up to its part, state or modifier: `a63-Card` in `a63-Card-header`. */
const BLOCK = /^a63-[A-Z][A-Za-z0-9]*/
const THEME_ATTRIBUTE = 'data-a63-theme'

/**
 * Every component block a piece of JavaScript or HTML names. No word boundary: in `"\na63-Card"` the
 * character before the name is the `n` of the escape.
 */
export function blocksIn(code) {
  return code.match(/a63-[A-Z][A-Za-z0-9]*/g) ?? []
}

/** Every theme a stylesheet has rules for. */
export function themesIn(css) {
  return [...css.matchAll(/data-a63-theme=["']?([\w-]+)/g)].map(([, theme]) => theme)
}

/**
 * Remove the rules that can never match: those that need a component the app does not name, or a
 * theme it does not use. A selector it cannot decide stays.
 *
 * @param {string} css Built CSS, with nesting already flattened or not.
 * @param {{ blocks: Set<string>, themes?: string[] }} used `themes` left out keeps every theme.
 */
export function pruneCss(css, { blocks, themes }) {
  const root = postcss.parse(css)
  const matches = selector => canMatch(selector, { blocks, themes })

  root.walkRules(rule => {
    if (/keyframes$/i.test(rule.parent.name ?? '')) return
    const list = selectorParser().astSync(rule.selector)
    const kept = list.nodes.filter(matches)
    if (kept.length === list.nodes.length) return
    if (kept.length === 0) rule.remove()
    else rule.selector = kept.map(selector => String(selector).trim()).join(',')
  })
  removeEmpty(root)
  return root.toString()
}

/** Drop the at-rules left with nothing in them, but no `@layer`: an empty one still sets layer order. */
function removeEmpty(container) {
  for (const node of [...container.nodes]) {
    if (!node.nodes) continue
    removeEmpty(node)
    if (node.type === 'atrule' && node.nodes.length === 0 && node.name !== 'layer') node.remove()
  }
}

function canMatch(selector, used) {
  return themesOf(selector, used).size > 0
}

/** The values `data-a63-theme` can have on the element a selector matches; `null` is no attribute. */
function themesOf(selector, used) {
  const every = new Set([null, ...(used.themes ?? [ANY])])
  let element = every
  for (const node of selector.nodes) {
    if (node.type === 'combinator') {
      if (element.size === 0) return element
      element = every
      continue
    }
    const allowed = themesAllowedBy(node, used, every)
    element = new Set([...element].filter(theme => allowed.has(theme)))
  }
  return element
}

/** Stands for every theme when the app does not list its own, so no theme selector is ruled out. */
const ANY = Symbol('any theme')
const NONE = new Set()

function themesAllowedBy(node, used, every) {
  if (node.type === 'class') {
    const block = node.value.match(BLOCK)?.[0]
    return block && !used.blocks.has(block) ? NONE : every
  }
  if (node.type === 'attribute') return themesOfAttribute(node, every)
  if (node.type !== 'pseudo') return every

  if ([':is', ':where', ':matches'].includes(node.value)) {
    return new Set(node.nodes.flatMap(branch => [...themesOf(branch, used)]))
  }
  if ([':has', ':host', ':host-context', '::slotted'].includes(node.value) && node.nodes.length) {
    return node.nodes.some(branch => canMatch(branch, used)) ? every : NONE
  }
  if (node.value === ':not') {
    // Only `:not([data-a63-theme…])` says anything about the theme; any other argument may not hold.
    const denied = node.nodes.flatMap(({ nodes }) =>
      nodes.length === 1 && nodes[0].type === 'attribute' && isThemeTest(nodes[0])
        ? [...themesOfAttribute(nodes[0], every)].filter(theme => theme !== ANY)
        : []
    )
    return new Set([...every].filter(theme => !denied.includes(theme)))
  }
  return every
}

/** `[data-a63-theme]` and `[data-a63-theme=name]`, the two forms the stylesheets use. */
function isThemeTest(node) {
  return (
    node.attribute === THEME_ATTRIBUTE &&
    !node.insensitive &&
    (!node.operator || node.operator === '=')
  )
}

function themesOfAttribute(node, every) {
  if (!isThemeTest(node)) return every
  return new Set(
    [...every].filter(
      theme => theme !== null && (theme === ANY || !node.operator || theme === node.value)
    )
  )
}
