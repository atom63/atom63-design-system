/**
 * Spec sheets: a component's spec (`packages/design/components/<name>/component.json`) drawn as
 * tables in Figma, so every component has a page a person can review and comment on, with or
 * without golden cells. The cells sheets (src/sheets.mjs) show how a component looks per look;
 * the spec sheet shows why and how it behaves: its intent, anatomy, states, behaviour, outcomes,
 * motion and contract. Figma is a projection here too (ADR 0010): every line comes from the spec
 * and nothing is read back.
 *
 * Each row is named `<component> · spec/<section>/<key>`, the address a comment on it is mapped
 * back to (scripts/feedback.mjs), and the JSON pointer of the spec entry it draws.
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const components = path.join(repo, 'packages/design/components')

/** Every component with a spec, in name order. */
export const SPECS = readdirSync(components, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => d.name)
  .sort()

/** The spec sections a row can live in, in sheet order; `spec/<section>/<key>` is a JSON pointer. */
export const SECTIONS = ['anatomy', 'states', 'behavior', 'outcomes', 'motion', 'contract']

export function loadComponentSpec(name) {
  return JSON.parse(readFileSync(path.join(components, name, 'component.json'), 'utf8'))
}

/** A motion value (`{ref}`, `{keyword}`, `{dim}`, `{var}`) as a person reads it. */
function motionValue(v) {
  if (!v) return '—'
  if (v.ref) return v.ref
  if (v.keyword) return v.keyword
  if (v.dim) return v.dim.join('')
  if (v.var) return `var(${v.var})`
  return JSON.stringify(v)
}

/** A transition trigger: `press trigger`, `Enter on trigger`, `type "a" in control`. */
function trigger(on = {}) {
  if (on.press) return `press ${on.press}`
  if (on.key) return `${on.key === ' ' ? 'Space' : on.key}${on.part ? ` on ${on.part}` : ''}`
  if (on.text) return `type “${on.text}”${on.part ? ` in ${on.part}` : ''}`
  return Object.entries(on)
    .map(([k, v]) => `${k} ${v}`)
    .join(', ')
}

function transition(t) {
  const from = t.from?.length ? t.from.join(' | ') : 'any'
  const extra = [
    t.emits && `emits ${t.emits}`,
    t.focus && `focus → ${t.focus}`,
    t.blockedBy?.length && `not when ${t.blockedBy.join(' or ')}`,
  ].filter(Boolean)
  return `${trigger(t.on)}: ${from} → ${t.to ?? 'same'}${extra.length ? ` (${extra.join('; ')})` : ''}`
}

/** A contract list resolved through its `$ref` into `lists`. */
function contractLists(contract = {}) {
  const lists = contract.lists ?? {}
  const out = []
  for (const [key, value] of Object.entries(contract.contract ?? {})) {
    const ref = value?.$ref?.match(/^#\/lists\/(.+)$/)?.[1]
    const values = ref ? lists[ref] : Array.isArray(value) ? value : undefined
    if (values) out.push([key, values.length ? values.join(', ') : '(none)'])
    else if (value && typeof value !== 'object') out.push([key, String(value)])
  }
  return out
}

/**
 * One component's spec sheet: a list of sections, each a table of rows. A row is
 * `{ key, cells }` with `cells` in the section's column order.
 */
export function buildSpecSheet(name) {
  const spec = loadComponentSpec(name)
  const sections = []
  const section = (id, title, cols, rows) => {
    if (rows.length) sections.push({ id, title, cols, rows })
  }
  section(
    'anatomy',
    'Anatomy',
    ['Part', 'Shown', 'Role'],
    Object.entries(spec.anatomy ?? {}).map(([part, p]) => ({
      key: part,
      cells: [
        part,
        p.presence === 'state' ? `when ${(p.states ?? []).join(', ')}` : (p.presence ?? ''),
        p.role ?? '',
      ],
    }))
  )
  const states = spec.states?.values ?? {}
  const order = [
    ...(spec.states?.precedence ?? []).filter(s => s in states),
    ...Object.keys(states).filter(s => !(spec.states?.precedence ?? []).includes(s)),
  ]
  section(
    'states',
    `States${spec.states?.precedence?.length ? ' (highest precedence first)' : ''}`,
    ['State', 'Drawn by', 'What a person sees'],
    order.map(state => {
      const s = states[state]
      const notes = [
        s.required && 'required',
        s.implies?.length && `implies ${s.implies.join(', ')}`,
        s.external && 'set from outside',
      ].filter(Boolean)
      return {
        key: state,
        cells: [state, [s.drawn, ...notes].filter(Boolean).join(' · '), s.description ?? ''],
      }
    })
  )
  section(
    'behavior',
    'Behaviour',
    ['Behaviour', 'Transitions', 'What happens'],
    Object.entries(spec.behavior ?? {}).map(([id, b]) => ({
      key: id,
      cells: [
        id,
        (b.transitions ?? []).map(transition).join('\n') ||
          `states: ${(b.states ?? []).join(', ')}`,
        b.description ?? '',
      ],
    }))
  )
  section(
    'outcomes',
    'Outcomes (each proved by tests)',
    ['Outcome', 'Kind · tests', 'Promise'],
    Object.entries(spec.outcomes ?? {}).map(([id, o]) => {
      const tests = o.tests ?? []
      const renderers = [...new Set(tests.map(t => t.renderer).filter(Boolean))]
      return {
        key: id,
        cells: [
          id,
          `${o.kind ?? ''} · ${tests.length} test${tests.length === 1 ? '' : 's'}${renderers.length ? ` (${renderers.join(', ')})` : ''}`,
          o.description ?? '',
        ],
      }
    })
  )
  const motion = spec.motion
  section(
    'motion',
    'Motion',
    ['Motion', 'Timing', 'What moves'],
    typeof motion === 'string'
      ? [
          {
            key: motion,
            cells: [
              motion,
              '—',
              motion === 'none' ? 'Nothing animates.' : 'Motion is not specified yet.',
            ],
          },
        ]
      : Object.entries(motion ?? {}).map(([id, m]) => ({
          key: id,
          cells: [
            id,
            [
              `${motionValue(m.duration)} · ${motionValue(m.easing)}`,
              m.states?.length && `on ${m.states.join(', ')}`,
              m.reducedMotion && `reduced motion: ${m.reducedMotion}`,
            ]
              .filter(Boolean)
              .join('\n'),
            m.description ?? '',
          ],
        }))
  )
  section(
    'contract',
    `Contract${spec.contract?.maturity ? ` (${spec.contract.maturity})` : ''}`,
    ['Field', 'Values'],
    contractLists(spec.contract).map(([key, values]) => ({ key, cells: [key, values] }))
  )
  return {
    component: name,
    source: `packages/design/components/${name}/component.json`,
    intent: spec.intent ?? '',
    composes: spec.composes,
    sections,
  }
}

/** The row name a comment maps back from: `<component> · spec/<section>/<key>`. */
export const rowName = (component, section, key) => `${component} · spec/${section}/${key}`
