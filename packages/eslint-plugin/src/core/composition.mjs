import ts from 'typescript'

/**
 * Compositions that leave out a part their component's contract requires, in
 * one TSX file: a `<DialogContent>` from `@atom63/*` with no `DialogTitle`
 * inside it, a `<Tabs>` with no `TabsList`. The required parts come from each
 * contract's `composition.requiredParts`, with every name's aliases.
 *
 * A composition is reported only when its whole subtree is in the file: an
 * element with spread props or a `children` prop, a component that is not an
 * `@atom63/*` import, or an expression that is not markup could hold the part,
 * so the element passes.
 * @param {string} source
 * @param {{ part: string[], within: string[], reason: string }[]} requiredParts
 * @returns {{ rule: 'complete-composition', line: number, within: string, part: string, reason: string }[]}
 */
export function findIncompleteCompositions(source, requiredParts, fileName = 'file.tsx') {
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
  if (imported.size === 0) return []

  const opening = node => (ts.isJsxElement(node) ? node.openingElement : node)
  const isElement = node => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)

  /** The `@atom63/*` names in an element's subtree, or null when it may hold more. */
  const contents = root => {
    const names = new Set()
    let open = false
    const visit = node => {
      if (open) return
      if (isElement(node) && node !== root) {
        const tag = opening(node).tagName.getText(file)
        const name = imported.get(tag)
        if (name) names.add(name)
        else if (!/^[a-z]/.test(tag)) open = true
      }
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        for (const attribute of node.attributes.properties) {
          if (ts.isJsxSpreadAttribute(attribute) || attribute.name.getText(file) === 'children')
            open = true
        }
      }
      if (ts.isJsxExpression(node) && node.parent && !ts.isJsxAttribute(node.parent)) {
        const expression = node.expression
        let markup = false
        const find = child => {
          if (markup) return
          if (isElement(child) || ts.isJsxFragment(child)) markup = true
          else ts.forEachChild(child, find)
        }
        if (expression) find(expression)
        // `{children}` or `{renderItems()}` may hold anything; a literal holds nothing.
        if (
          expression &&
          !markup &&
          !ts.isStringLiteral(expression) &&
          !ts.isNumericLiteral(expression) &&
          !ts.isNoSubstitutionTemplateLiteral(expression) &&
          !ts.isTemplateExpression(expression)
        )
          open = true
      }
      // Markup in attributes (`render={<a />}`) is not inside the element's children.
      if (ts.isJsxAttribute(node)) return
      ts.forEachChild(node, visit)
    }
    visit(root)
    return open ? null : names
  }

  const findings = []
  const visit = node => {
    if (isElement(node)) {
      const name = imported.get(opening(node).tagName.getText(file))
      const rules = name ? requiredParts.filter(required => required.within.includes(name)) : []
      if (rules.length > 0) {
        const names = contents(node)
        if (names) {
          for (const required of rules) {
            if (required.part.some(part => names.has(part))) continue
            const { line } = file.getLineAndCharacterOfPosition(node.getStart(file))
            findings.push({
              rule: /** @type {const} */ ('complete-composition'),
              line: line + 1,
              within: name,
              part: required.part[0],
              reason: required.reason,
            })
          }
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return findings
}
