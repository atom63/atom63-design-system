/**
 * Rules over the replication benchmark's escapes (`src/core/escapes.mjs`):
 * places where screen code steps outside the design system. Each reports
 * exactly what the benchmark counts.
 */
import { defineRule } from '../lib/define.mjs'
import { escapesOf } from '../lib/scans.mjs'

/** The component to reach for instead of each element. */
const replacements = {
  a: 'DestinationLink (or a Button with render={<a />})',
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

const kebab = name => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

/** @param {string} escapeRule @param {(match: string) => Record<string, string>} data */
const fromEscapes = (escapeRule, data) => sourceCode =>
  escapesOf(sourceCode)
    .filter(escape => escape.rule === escapeRule)
    .map(escape => ({ line: escape.line, data: data(escape.match) }))

export const noRawControl = defineRule({
  description: 'Use a design-system component instead of an interactive HTML element.',
  message:
    '{{element}} rebuilds a control the design system already has. Use {{replacement}} from @atom63/ui-react (`atom63 search {{tag}}`), or pass the element as its `render` prop.',
  find: fromEscapes('raw-control', match => {
    const tag = match.slice(1, -1)
    return { element: match, replacement: replacements[tag] ?? 'a component', tag }
  }),
})

export const noComponentOverride = defineRule({
  description: 'Do not repaint a design-system component through its className.',
  message:
    '`{{utility}}` repaints <{{component}}>. Its className may only place it (margin, size, position, layout). Use its props instead (`atom63 component {{slug}}`), or note the missing prop with a `gap:` comment.',
  find: fromEscapes('component-override', match => {
    const [component, utility] = match.split(' ')
    return { component, utility, slug: kebab(component.split('.')[0]) }
  }),
})

export const noReachInSelector = defineRule({
  description: 'Do not style markup you do not own through an arbitrary variant.',
  message:
    '`{{token}}` styles markup inside another element from outside. Use a prop or variant of the component; if the system lacks one, note it with a `gap:` comment.',
  find: fromEscapes('arbitrary-selector', token => ({ token })),
})

export const noRawValue = defineRule({
  description: 'Take lengths and values from the spacing scale and tokens, not arbitrary values.',
  message:
    '`{{token}}` hardcodes a value. Use a spacing step or size utility, or read a `--a63-*` token (`atom63 token <words>`).',
  find: fromEscapes('arbitrary-value', token => ({ token })),
})

export const noInlineStyle = defineRule({
  description: 'Style with classes and tokens, not the style prop.',
  message:
    '`style` sets values outside the system. Use classes and `--a63-*` tokens; for a value computed at runtime, disable this line with a reason.',
  find: fromEscapes('inline-style', () => ({})),
})
