/**
 * `no-raw-control`: an interactive HTML element (`<button>`, `<a>`, `<input>`,
 * …) where the design system has a component for it. The system's components
 * carry the focus ring, states, sizes and theming a raw element lacks. An
 * element passed as a component's `render` prop is that component's own root
 * and passes, and so does `<form>`.
 */
import { findSyntaxEscapes } from '../core/escapes.mjs'

/** The component to reach for instead of each element. */
const replacements = {
  a: 'Link (or a Button with render={<a />})',
  button: 'Button',
  details: 'Collapsible or Accordion',
  dialog: 'Dialog',
  input: 'Input, Checkbox, Radio or Switch',
  label: 'Label or Field',
  option: 'Select or Combobox items',
  select: 'Select or NativeSelect',
  summary: 'Collapsible or Accordion',
  textarea: 'Textarea',
}

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Use a design-system component instead of an interactive HTML element.',
    },
    messages: {
      rawControl:
        '{{element}} rebuilds a control the design system already has. Use {{replacement}} from @atom63/ui-react (`atom63 search {{tag}}`), or pass the element as its `render` prop.',
    },
    schema: [],
  },
  create(context) {
    return {
      'Program:exit'() {
        const { sourceCode } = context
        for (const escape of findSyntaxEscapes(sourceCode.text, context.filename)) {
          if (escape.rule !== 'raw-control') continue
          const tag = escape.match.slice(1, -1)
          context.report({
            loc: lineLoc(sourceCode, escape.line),
            messageId: 'rawControl',
            data: { element: escape.match, replacement: replacements[tag] ?? 'a component', tag },
          })
        }
      },
    }
  },
}

/** The whole of a 1-based line, as an ESLint location. */
function lineLoc(sourceCode, line) {
  const text = sourceCode.lines[line - 1] ?? ''
  const column = text.length - text.trimStart().length
  return { start: { line, column }, end: { line, column: text.length } }
}
