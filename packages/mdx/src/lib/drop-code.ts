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

/**
 * MDX renders a lower-case name, and any name that is not a JavaScript identifier (`<My-el>`), as an
 * HTML element. The rest are the host's components.
 */
const isElement = ({ name }: MdxNode) => /^[a-z]|[-:]/.test(name ?? '')

/**
 * Whether a string holds a `javascript:` URL. React blocks those only under its own spelling of a
 * prop, and HTML reads `SRC`, `formaction` and an SVG animation's `values` just the same, so an
 * element loses the attribute whatever its name. A component's text may mention the scheme, so there
 * only a value that starts with it counts. The URL parser skips control characters and spaces.
 */
function isScriptUrl(node: MdxNode, value: unknown): boolean {
  if (typeof value !== 'string') return false
  // eslint-disable-next-line no-control-regex -- the characters a URL parser skips
  const at = value.replace(/[\u0000-\u0020]/g, '').search(/javascript:/i)
  return isElement(node) ? at >= 0 : at === 0
}

/**
 * An attribute that holds code: a spread, an expression, or a string the browser runs. React's server
 * renderer writes `onclick="…"` on a custom element, and a `srcdoc` page runs in this origin.
 */
function isCodeAttribute(node: MdxNode, { name = '', type, value }: MdxAttribute): boolean {
  return (
    type === 'mdxJsxExpressionAttribute' ||
    (typeof value === 'object' && value !== null) ||
    name.toLowerCase() === 'srcdoc' ||
    isScriptUrl(node, value) ||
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
