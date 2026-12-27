/**
 * Escapes: places where screen code steps outside the design system, found in
 * the syntax tree of one TSX file. The replication benchmark counts them, and
 * the plugin's rules report them. Pure functions over file contents.
 *
 * - `raw-control`: an interactive HTML element (`button`, `a`, `input`, …)
 *   that is not the `render` element of a design-system component. An
 *   element that only spreads the props it is given (`<a {...props} />`, the
 *   default for a `renderLink` slot) passes: the component it is rendered
 *   into supplies its classes and semantics.
 * - `inline-style`: a `style` prop.
 * - `arbitrary-value`: a Tailwind arbitrary value (`w-[37px]`) that reads no
 *   token, safe-area inset or spacing step. Grid tracks, aspect ratios
 *   and the properties of a transition (`transition-[flex-grow]`) with no
 *   length or colour in them are structure, not values, and pass.
 * - `arbitrary-selector`: a Tailwind arbitrary variant (`[&>svg]:size-6`,
 *   `has-[svg]:p-2`), which reaches into markup the screen does not own. A
 *   state variant with a bracketed value (`data-[selected]:`,
 *   `aria-[current=page]:`, `group-data-[open]:`) reads the element's own
 *   attributes or an ancestor's state, and passes.
 * - `component-override`: a color, type, border, radius or shadow utility in
 *   the `className` of a design-system component, which repaints it. Theme
 *   scope roots (`Atom63Theme`, `UIProvider`) draw no recipe and pass.
 * - `off-system-import`: an import from anything other than the published
 *   design-system entry points, React and the icon set.
 */
import ts from 'typescript'

/** HTML elements a person operates. Layout and text elements do not count. */
export const interactiveHtml = new Set([
  'a',
  'button',
  'details',
  'dialog',
  'form',
  'input',
  'label',
  'option',
  'select',
  'summary',
  'textarea',
])

const allowedImport =
  /^(?:react|react-dom(?:\/client)?|lucide-react|@atom63\/ui-react(?:\/(?:calendar|chart|layout|media|media\/lightbox|preview|theme))?|@atom63\/styles(?:\/.*)?)$/

/* A token read, a safe-area inset, a spacing step or a theme function: still the system's values. */
const tokenValue = /var\(--|env\(|--spacing\(|theme\(/

/*
 * Arbitrary values that state a layout structure, not a measurement: grid
 * tracks (`grid-cols-[auto_minmax(0,1fr)]`), aspect ratios
 * (`aspect-[4/3]`) and the properties a transition names
 * (`transition-[flex-grow]`). There is no token for them. They pass while they hold no
 * length or colour; a fixed length (`grid-cols-[12rem_1fr]`) still counts.
 */
const structuralUtility = /^(?:grid-cols|grid-rows|aspect|col-span|row-span|col|row|transition)-\[/
const lengthOrColor =
  /#|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color|color-mix)\(|\d(?:px|r?em|%|vw|vh|vi|vb|[sdl]v[hw]|vmin|vmax|ch|ex|cap|lh|rlh|cq[whib]|cqmin|cqmax|pt|pc|cm|mm|q|in|m?s)(?![a-z])/i

/*
 * Components that scope the theme rather than draw a recipe: their className
 * paints the page they wrap (`<Atom63Theme className="bg-background …">`).
 */
const scopeRoots = new Set(['Atom63Theme', 'UIProvider'])

/* Utilities that repaint a component rather than place it. */
const paintUtility =
  /^(?:text-(?!(?:start|end|center|left|right|justify|wrap|nowrap|balance|pretty|ellipsis|clip)$)|bg-|border|rounded|shadow|font-|leading-|tracking-|ring|outline|opacity-|fill-|stroke-)/

/* A variant that selects other markup: `[&_svg]`, `[.dark_&]`, `has-[svg]`. */
const reachInVariant = /^(?:\[|(?:group-|peer-)?has-\[)/

/** The variants of a class token (`md:data-[open]:` → `md`, `data-[open]`), split outside brackets. */
function variantSegments(variants) {
  const segments = []
  let depth = 0
  let current = ''
  for (const char of variants) {
    if (char === '[') depth += 1
    if (char === ']') depth -= 1
    if (char === ':' && depth === 0) {
      segments.push(current)
      current = ''
    } else current += char
  }
  return segments
}

/** Class tokens in a className string, with their variants. */
function classTokens(value) {
  return value.split(/\s+/).filter(Boolean)
}

/**
 * Escapes in one TSX file that need its syntax tree: raw controls, inline
 * styles, component overrides, arbitrary values and selectors, imports.
 */
export function findSyntaxEscapes(source, fileName = 'file.tsx') {
  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const escapes = []
  const at = node => file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1
  const systemNames = new Set()

  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement)) continue
    const from = /** @type {import('typescript').StringLiteral} */ (statement.moduleSpecifier).text
    if (from.startsWith('.')) continue
    if (!allowedImport.test(from)) {
      escapes.push({ rule: 'off-system-import', line: at(statement), match: from })
    }
    const bindings = statement.importClause?.namedBindings
    if (from.startsWith('@atom63/') && bindings && ts.isNamedImports(bindings)) {
      for (const element of bindings.elements) systemNames.add(element.name.text)
    }
  }

  const isRenderProp = node => {
    // <Item render={<a … />}>: the element is the component's own root.
    let parent = node.parent
    if (ts.isJsxElement(parent)) parent = parent.parent
    if (parent && ts.isParenthesizedExpression(parent)) parent = parent.parent
    return (
      parent &&
      ts.isJsxExpression(parent) &&
      ts.isJsxAttribute(parent.parent) &&
      parent.parent.name.getText(file) === 'render'
    )
  }

  // <a {...props}>{children}</a>: a pass-through render target, with no
  // attributes of its own beyond `key` and `ref`.
  const isPassThrough = node => {
    const attributes = node.attributes.properties
    return (
      attributes.some(attribute => ts.isJsxSpreadAttribute(attribute)) &&
      attributes.every(
        attribute =>
          ts.isJsxSpreadAttribute(attribute) ||
          ['key', 'ref'].includes(attribute.name.getText(file))
      )
    )
  }

  const classValues = attribute => {
    const init = attribute.initializer
    if (!init) return []
    if (ts.isStringLiteral(init)) return [init.text]
    const values = []
    const collect = node => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
        values.push(node.text)
      else if (ts.isTemplateExpression(node)) {
        values.push(node.head.text)
        for (const span of node.templateSpans) values.push(span.literal.text)
      }
      ts.forEachChild(node, collect)
    }
    collect(init)
    return values
  }

  const visit = node => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(file)
      const element = ts.isJsxOpeningElement(node) ? node.parent : node
      if (
        interactiveHtml.has(tag) &&
        tag !== 'form' &&
        !isRenderProp(element) &&
        !isPassThrough(node)
      ) {
        escapes.push({ rule: 'raw-control', line: at(node), match: `<${tag}>` })
      }
      for (const attribute of node.attributes.properties) {
        if (!ts.isJsxAttribute(attribute)) continue
        const name = attribute.name.getText(file)
        if (name === 'style')
          escapes.push({ rule: 'inline-style', line: at(attribute), match: 'style' })
        if (name !== 'className') continue
        for (const value of classValues(attribute)) {
          for (const token of classTokens(value)) {
            const utility = token.slice(token.lastIndexOf(':') + 1).replace(/^!|!$/g, '')
            const variants = token.slice(0, token.lastIndexOf(':') + 1)
            if (variantSegments(variants).some(segment => reachInVariant.test(segment))) {
              escapes.push({ rule: 'arbitrary-selector', line: at(attribute), match: token })
            }
            const arbitrary = /\[([^\]]+)\]/.exec(utility)
            if (
              arbitrary &&
              !tokenValue.test(arbitrary[1]) &&
              !(structuralUtility.test(utility) && !lengthOrColor.test(arbitrary[1]))
            ) {
              escapes.push({ rule: 'arbitrary-value', line: at(attribute), match: token })
            }
            const component = tag.split('.')[0]
            if (
              systemNames.has(component) &&
              !scopeRoots.has(component) &&
              paintUtility.test(utility)
            ) {
              escapes.push({
                rule: 'component-override',
                line: at(attribute),
                match: `${tag} ${token}`,
              })
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return escapes
}
