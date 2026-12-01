import ts from 'typescript'

/**
 * Icon-only controls with no accessible name, in one TSX file: a `<Button>`
 * from `@atom63/*` with an `icon*` size, or any `@atom63/*` component named
 * `…IconButton`, that has no `aria-label`, `aria-labelledby` or `title` (on
 * itself or on the element its `render` prop draws), no spread props that could
 * carry one, and no text in its children.
 *
 * A screen reader announces such a control as "button" and nothing else.
 * Children count as text when they hold text anywhere inside (an `sr-only`
 * span passes) or an expression that is not an element (`{label}` passes,
 * since it may be text).
 * @returns {{ rule: 'icon-button-label', line: number, match: string }[]}
 */
export function findUnlabelledIconControls(source, fileName = 'file.tsx') {
  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  /** Local name → the name it was imported as, for `@atom63/*` imports. */
  const imported = new Map()
  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement) || !statement.importClause) continue
    const from = /** @type {import('typescript').StringLiteral} */ (statement.moduleSpecifier).text
    const bindings = statement.importClause.namedBindings
    if (!from.startsWith('@atom63/') || !bindings || !ts.isNamedImports(bindings)) continue
    for (const element of bindings.elements)
      imported.set(element.name.text, (element.propertyName ?? element.name).text)
  }

  const literal = initializer => {
    if (!initializer) return undefined
    if (ts.isStringLiteral(initializer)) return initializer.text
    if (ts.isJsxExpression(initializer) && initializer.expression) {
      const expression = initializer.expression
      if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression))
        return expression.text
    }
    return undefined
  }

  /** True when the children may put text in the control. */
  const hasText = children =>
    children.some(child => {
      if (ts.isJsxText(child)) return child.text.trim() !== ''
      if (ts.isJsxExpression(child)) {
        const expression = child.expression
        if (!expression) return false
        return !(ts.isJsxElement(expression) || ts.isJsxSelfClosingElement(expression))
      }
      if (ts.isJsxElement(child)) return hasText(child.children)
      if (ts.isJsxFragment(child)) return hasText(child.children)
      return false
    })

  const findings = []
  const visit = node => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const name = imported.get(node.tagName.getText(file))
      const attributes = node.attributes.properties
      const attribute = key =>
        attributes.find(entry => ts.isJsxAttribute(entry) && entry.name.getText(file) === key)
      const size = attribute('size')
      const iconOnly =
        (name === 'Button' &&
          size &&
          ts.isJsxAttribute(size) &&
          /^icon/.test(literal(size.initializer) ?? '')) ||
        (name !== undefined && name.endsWith('IconButton'))
      const nameKeys = ['aria-label', 'aria-labelledby', 'title']
      const render = attribute('render')
      const rendered =
        render &&
        ts.isJsxAttribute(render) &&
        render.initializer &&
        ts.isJsxExpression(render.initializer)
          ? render.initializer.expression
          : undefined
      // `render={<a aria-label="…" />}` names the control it renders; a render
      // function or variable may, so it passes.
      const namedByRender =
        rendered !== undefined &&
        (!(ts.isJsxSelfClosingElement(rendered) || ts.isJsxElement(rendered)) ||
          (ts.isJsxElement(rendered)
            ? rendered.openingElement
            : rendered
          ).attributes.properties.some(
            entry => ts.isJsxSpreadAttribute(entry) || nameKeys.includes(entry.name.getText(file))
          ))
      const named =
        attributes.some(ts.isJsxSpreadAttribute) ||
        nameKeys.some(key => attribute(key)) ||
        namedByRender
      const children = ts.isJsxOpeningElement(node) ? node.parent.children : []
      if (iconOnly && !named && !hasText(children)) {
        const { line } = file.getLineAndCharacterOfPosition(node.getStart(file))
        findings.push({
          rule: /** @type {const} */ ('icon-button-label'),
          line: line + 1,
          match: node.getText(file).split('\n')[0],
        })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return findings
}
