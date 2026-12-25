type MdxAttribute = { type: string; name?: string; value?: unknown }

type MdxNode = {
  type: string
  name?: string | null
  attributes?: MdxAttribute[]
  children?: MdxNode[]
}

const CODE_NODES = new Set(['mdxjsEsm', 'mdxFlowExpression', 'mdxTextExpression'])

/**
 * `<script>` runs what it holds or loads: React hoists an `async` one into the head. A dotted name
 * through `constructor`, such as `<Callout.constructor>`, would render JavaScript's `Function`.
 */
function isCode({ name, type }: MdxNode): boolean {
  return CODE_NODES.has(type) || /^script$|\bconstructor\b/i.test(name ?? '')
}

/** Lower-case names are HTML elements; the rest are the host's components. */
const isElement = (node: MdxNode) => /^[a-z]/.test(node.name ?? '')

/**
 * An attribute that holds code: a spread, an expression, or a string the browser runs. React
 * passes `onclick="…"` through to a custom element, and a `srcdoc` page runs in this origin.
 */
function isCodeAttribute(node: MdxNode, { name = '', type, value }: MdxAttribute): boolean {
  return (
    type === 'mdxJsxExpressionAttribute' ||
    (typeof value === 'object' && value !== null) ||
    name.toLowerCase() === 'srcdoc' ||
    (isElement(node) && /^on/i.test(name))
  )
}

function dropFrom(node: MdxNode): void {
  if (node.attributes) {
    node.attributes = node.attributes.filter(attribute => !isCodeAttribute(node, attribute))
  }
  if (node.children) {
    node.children = node.children.filter(child => !isCode(child))
    node.children.forEach(dropFrom)
  }
}

/** Remark plugin: removes the code an MDX file carries and keeps its text and its JSX tags. */
export function dropCode() {
  return dropFrom
}
