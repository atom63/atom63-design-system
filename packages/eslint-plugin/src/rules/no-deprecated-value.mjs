/**
 * `no-deprecated-value`: a prop value a component contract lists as a
 * deprecated alias, such as `size="default"` on Dialog, which became `md`.
 * The values come from the contracts' `deprecatedAliases`, on the ui-react parts
 * that resolve them; the fix writes the value that replaced it.
 */
import ts from 'typescript'

import { deprecatedValues } from '../lib/data.mjs'
import { defineRule, perFile } from '../lib/define.mjs'

const findDeprecated = perFile(text => {
  const file = ts.createSourceFile(
    'file.tsx',
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const systemNames = new Map()
  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement)) continue
    const from = /** @type {import('typescript').StringLiteral} */ (statement.moduleSpecifier).text
    const bindings = statement.importClause?.namedBindings
    if (!from.startsWith('@atom63/') || !bindings || !ts.isNamedImports(bindings)) continue
    for (const element of bindings.elements)
      systemNames.set(element.name.text, (element.propertyName ?? element.name).text)
  }
  const findings = []
  const visit = node => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const [local, ...member] = node.tagName.getText(file).split('.')
      const imported = systemNames.get(local)
      const name = imported && [imported, ...member].join('')
      /* Keyed by the exact part that takes the alias: AlertDialogAction takes Button's
         variants, so the AlertDialog popup's `destructive` alias does not apply to it. */
      const aliases = name && Object.hasOwn(deprecatedValues, name) ? deprecatedValues[name] : null
      if (aliases) {
        for (const attribute of node.attributes.properties) {
          if (!ts.isJsxAttribute(attribute) || !attribute.initializer) continue
          const prop = attribute.name.getText(file)
          let literal = attribute.initializer
          if (ts.isJsxExpression(literal) && literal.expression) literal = literal.expression
          if (!ts.isStringLiteral(literal)) continue
          const replacement = aliases[prop]?.[literal.text]
          if (!replacement) continue
          const start = literal.getStart(file)
          const quote = text[start]
          findings.push({
            line: file.getLineAndCharacterOfPosition(start).line + 1,
            range: [start, literal.getEnd()],
            fix: `${quote}${replacement}${quote}`,
            data: { prop, value: literal.text, replacement, component: name },
          })
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return findings
})

export default defineRule({
  description: 'Use the current name of a component prop value, not a deprecated alias.',
  message:
    '{{prop}}="{{value}}" on <{{component}}> is a deprecated name; use {{prop}}="{{replacement}}". The alias goes away in a breaking release.',
  fixable: 'code',
  find: sourceCode => findDeprecated(sourceCode),
})
