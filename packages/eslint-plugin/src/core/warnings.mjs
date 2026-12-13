import ts from 'typescript'

import { PRIMARY_BUDGET } from './policies.generated.mjs'

/**
 * Warnings in one TSX file, for `<Button>` imported from `@atom63/*`:
 * - `button-without-variant`: each one that passes no `variant` (and spreads no
 *   props that could carry one). It draws the `default` neutral solid, the
 *   heaviest neutral, which is rarely meant for a back, keypad or secondary
 *   action.
 * - `multiple-primary`: one warning, at the first one over the budget, when
 *   more than `PRIMARY_BUDGET` (policy `single-primary` in
 *   packages/design/policies/composition.json) pass a literal
 *   `variant="primary"` (or `{'primary'}`). One main action per view is the
 *   rule; a computed variant is not counted.
 * - `ghost-without-tone`: each one that passes a literal `variant="ghost"`
 *   and no `tone` (and spreads no props that could carry one). Secondary
 *   actions in toolbars, rows and card headers take `tone="muted"`.
 * @returns {{ rule: 'button-without-variant' | 'multiple-primary' | 'ghost-without-tone', line: number, match: string }[]}
 */
export function findWarnings(source, fileName = 'file.tsx') {
  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const systemButtons = new Set()
  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement) || !statement.importClause) continue
    const from = /** @type {import('typescript').StringLiteral} */ (statement.moduleSpecifier).text
    const bindings = statement.importClause.namedBindings
    if (!from.startsWith('@atom63/') || !bindings || !ts.isNamedImports(bindings)) continue
    for (const element of bindings.elements) {
      if ((element.propertyName ?? element.name).text === 'Button')
        systemButtons.add(element.name.text)
    }
  }
  const warnings = []
  const primaries = []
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
  const visit = node => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      systemButtons.has(node.tagName.getText(file))
    ) {
      const attributes = node.attributes.properties
      const open = attributes.some(
        attribute =>
          ts.isJsxSpreadAttribute(attribute) ||
          (ts.isJsxAttribute(attribute) && attribute.name.getText(file) === 'variant')
      )
      const { line } = file.getLineAndCharacterOfPosition(node.getStart(file))
      if (!open) {
        warnings.push({
          rule: /** @type {const} */ ('button-without-variant'),
          line: line + 1,
          match: node.getText(file).split('\n')[0],
        })
      }
      const variant = attributes.find(
        attribute => ts.isJsxAttribute(attribute) && attribute.name.getText(file) === 'variant'
      )
      if (variant && ts.isJsxAttribute(variant) && literal(variant.initializer) === 'primary')
        primaries.push({ line: line + 1, match: node.getText(file).split('\n')[0] })
      const toned = attributes.some(
        attribute =>
          ts.isJsxSpreadAttribute(attribute) ||
          (ts.isJsxAttribute(attribute) && attribute.name.getText(file) === 'tone')
      )
      if (
        variant &&
        ts.isJsxAttribute(variant) &&
        literal(variant.initializer) === 'ghost' &&
        !toned
      ) {
        warnings.push({
          rule: /** @type {const} */ ('ghost-without-tone'),
          line: line + 1,
          match: node.getText(file).split('\n')[0],
        })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  if (primaries.length > PRIMARY_BUDGET) {
    const over = primaries[PRIMARY_BUDGET]
    warnings.push({
      rule: /** @type {const} */ ('multiple-primary'),
      line: over.line,
      match: over.match,
    })
  }
  return warnings
}
