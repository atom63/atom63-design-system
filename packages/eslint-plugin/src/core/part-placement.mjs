import ts from 'typescript'

/**
 * Design-system parts placed outside the root their styles hang from, in one TSX
 * file: an `AlertDialogHeader` inside a hand-built Base UI popup instead of an
 * `AlertDialogContent`, a `CardHeader` inside a `DialogContent`. A recipe styles a
 * part only as a descendant of its root's class (`.a63-AlertDialog-popup
 * .a63-AlertDialog-header`), so a part composed anywhere else renders unstyled,
 * and nothing fails until someone looks. The scoped parts come from each
 * recipe's binding (`generate-data.mjs`), with every name's aliases.
 *
 * A part is reported only when the file shows where it sits: some element
 * around it is another component (an `@atom63/*` import or a member tag such as
 * `DialogPrimitive.Popup`) and none of its ancestors is the root, by name or by
 * a `className` that carries the root's class. A part with only DOM elements,
 * your own components or a sibling part of the same root around it may be
 * rendered inside the root elsewhere, so it passes. Markup in an attribute
 * (`render={<a>…</a>}`) is rendered as or inside its element, so that element
 * counts as around it.
 * @param {string} source
 * @param {{ part: string[], within: string[], rootClass: string }[]} scopedParts
 * @returns {{ rule: 'part-within-root', line: number, part: string, within: string, host: string }[]}
 */
export function findMisplacedParts(source, scopedParts, fileName = 'file.tsx') {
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

  /** Imported part name → the scoped-part entries that name it. */
  const scopesOf = new Map()
  for (const scoped of scopedParts) {
    for (const part of scoped.part) scopesOf.set(part, [...(scopesOf.get(part) ?? []), scoped])
  }

  /** Imported part name → the root classes of the parts it is. */
  const familyOf = new Map()
  for (const scoped of scopedParts) {
    for (const part of scoped.part)
      familyOf.set(part, new Set([...(familyOf.get(part) ?? []), scoped.rootClass]))
  }

  const opening = node => (ts.isJsxElement(node) ? node.openingElement : node)
  const isElement = node => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)
  const classNameText = node => {
    for (const attribute of opening(node).attributes.properties) {
      if (ts.isJsxAttribute(attribute) && attribute.name.getText(file) === 'className')
        return attribute.initializer?.getText(file) ?? ''
    }
    return ''
  }

  const findings = []
  /** @param {import('typescript').Node} node @param {import('typescript').Node[]} ancestors */
  const visit = (node, ancestors) => {
    let next = ancestors
    if (isElement(node)) {
      const tag = opening(node).tagName.getText(file)
      const name = imported.get(tag)
      for (const scoped of (name && scopesOf.get(name)) ?? []) {
        const inRoot = ancestors.some(ancestor => {
          const ancestorTag = opening(ancestor).tagName.getText(file)
          return (
            scoped.within.includes(imported.get(ancestorTag) ?? '') ||
            classNameText(ancestor).includes(scoped.rootClass)
          )
        })
        if (inRoot) continue
        // The nearest component around the part shows where it sits. A sibling part
        // of the same root (a title in an `ItemContent`) may itself sit in the root
        // elsewhere, so the part passes and that sibling is the one checked.
        const host = [...ancestors].reverse().find(ancestor => {
          const ancestorTag = opening(ancestor).tagName
          return (
            ts.isPropertyAccessExpression(ancestorTag) || imported.has(ancestorTag.getText(file))
          )
        })
        if (!host) continue
        const hostName = imported.get(opening(host).tagName.getText(file))
        if (hostName && familyOf.get(hostName)?.has(scoped.rootClass)) continue
        const { line } = file.getLineAndCharacterOfPosition(node.getStart(file))
        findings.push({
          rule: /** @type {const} */ ('part-within-root'),
          line: line + 1,
          part: name,
          within: scoped.within[0],
          host: opening(host).tagName.getText(file),
        })
      }
      next = [...ancestors, node]
    }
    ts.forEachChild(node, child => visit(child, next))
  }
  visit(file, [])
  return findings
}
