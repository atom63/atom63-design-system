/**
 * The design spec of a component, read from its `packages/design/components/<name>/component.json`
 * (ADR 0010: the one code source of the design point of view). The docs page shows the parts of
 * the spec a designer reads: intent, anatomy, states, behaviour with the outcomes it promises, and
 * motion. The contract block is shown by the contract section, from ui-foundation.
 *
 * Pure functions over a spec: the page reads specs through `component-spec-sources.ts` (Vite glob),
 * the `.md` twins through the file system (vite-plugins/llms-txt.ts).
 */

type SpecValue = { dim: [number, string] } | { keyword: string } | { ref: string } | { var: string }

interface SpecPart {
  presence: 'always' | 'optional' | 'state'
  role: string
  states?: string[]
}

interface SpecState {
  description: string
  drawn: 'base' | 'recipe' | 'structure'
  required?: boolean
}

interface SpecBehavior {
  description: string
  outcomes?: string[]
  states?: string[]
}

interface SpecOutcome {
  description: string
  kind: string
}

interface SpecMotion {
  description: string
  direction?: string
  duration?: SpecValue
  easing?: SpecValue
  reducedMotion?: 'none' | 'static' | { duration?: SpecValue; easing?: SpecValue }
  states?: string[]
}

/** A component.json as the docs read it (the fields a designer reads). */
export interface ComponentSpecSource {
  anatomy: Record<string, SpecPart>
  behavior: Record<string, SpecBehavior>
  component: string
  composes?: string
  intent: string
  motion: 'deferred' | 'none' | Record<string, SpecMotion>
  motionDrawnBy?: string
  outcomes: Record<string, SpecOutcome>
  states: { precedence?: string[]; values: Record<string, SpecState> }
}

export interface ComponentSpecDoc {
  anatomy: { name: string; presence: string; role: string }[]
  behavior: {
    description: string
    name: string
    outcomes: { description: string; kind: string; name: string }[]
  }[]
  composes?: string
  intent: string
  motion:
    | { kind: 'deferred' | 'none' }
    | {
        kind: 'motion'
        drawnBy?: string
        rows: {
          description: string
          duration: string
          easing: string
          name: string
          reducedMotion: string
        }[]
      }
  states: { description: string; drawn: string; isBase: boolean; name: string }[]
}

/** A spec value as a reader sees it: a token as its CSS variable, a dimension with its unit. */
export function formatSpecValue(value: SpecValue | undefined): string {
  if (!value) return '—'
  if ('ref' in value) return `var(--${value.ref.replaceAll('.', '-')})`
  if ('var' in value) return `var(${value.var})`
  if ('dim' in value) return `${value.dim[0]}${value.dim[1]}`
  return value.keyword
}

const PRESENCE: Record<SpecPart['presence'], string> = {
  always: 'Always',
  optional: 'Optional',
  state: 'In a state',
}

const DRAWN: Record<SpecState['drawn'], string> = {
  base: 'Resting look',
  recipe: 'Recipe',
  structure: 'Structure',
}

function reducedMotion(motion: SpecMotion): string {
  const reduced = motion.reducedMotion
  if (reduced === undefined || reduced === 'static') return 'Instant'
  if (reduced === 'none') return 'Unchanged'
  const parts = [
    reduced.duration ? formatSpecValue(reduced.duration) : null,
    reduced.easing ? formatSpecValue(reduced.easing) : null,
  ].filter(Boolean)
  return parts.length > 0 ? parts.join(', ') : 'Unchanged'
}

export function componentSpecDoc(spec: ComponentSpecSource): ComponentSpecDoc {
  const order = spec.states.precedence ?? []
  const stateNames = Object.keys(spec.states.values).sort((a, b) => {
    const ai = order.indexOf(a)
    const bi = order.indexOf(b)
    return (ai === -1 ? order.length : ai) - (bi === -1 ? order.length : bi)
  })

  return {
    anatomy: Object.entries(spec.anatomy).map(([name, part]) => ({
      name,
      presence:
        part.presence === 'state' && part.states?.length
          ? `In ${part.states.join(', ')}`
          : PRESENCE[part.presence],
      role: part.role,
    })),
    behavior: Object.entries(spec.behavior).map(([name, behavior]) => ({
      description: behavior.description,
      name,
      outcomes: (behavior.outcomes ?? []).flatMap(id => {
        const outcome = spec.outcomes[id]
        return outcome ? [{ description: outcome.description, kind: outcome.kind, name: id }] : []
      }),
    })),
    composes: spec.composes,
    intent: spec.intent,
    motion:
      typeof spec.motion === 'string'
        ? { kind: spec.motion }
        : {
            drawnBy: spec.motionDrawnBy,
            kind: 'motion',
            rows: Object.entries(spec.motion).map(([name, motion]) => ({
              description: motion.description,
              duration: formatSpecValue(motion.duration),
              easing: formatSpecValue(motion.easing),
              name,
              reducedMotion: reducedMotion(motion),
            })),
          },
    states: stateNames.map(name => {
      const state = spec.states.values[name]
      return {
        description: state.description,
        drawn: DRAWN[state.drawn],
        isBase: state.drawn === 'base',
        name,
      }
    }),
  }
}

function cell(text: string): string {
  return text.replaceAll('|', '\\|').replaceAll('\n', ' ')
}

/** The design spec section as Markdown, for the page's `.md` twin. */
export function componentSpecMarkdown(source: ComponentSpecSource): string {
  const spec = componentSpecDoc(source)

  const lines: string[] = []
  if (spec.composes) {
    lines.push(
      `Composes \`${spec.composes}\`: it is drawn from that component's recipe, and from a recipe of its own for anything that one does not draw.`,
      ''
    )
  }
  lines.push('## Anatomy', '', '| Part | Shown | Role |', '| --- | --- | --- |')
  for (const part of spec.anatomy) {
    lines.push(`| \`${part.name}\` | ${cell(part.presence)} | ${cell(part.role)} |`)
  }
  lines.push(
    '',
    '## States',
    '',
    'Listed by precedence: when two hold at once, the one higher in the list is drawn.',
    '',
    '| State | Drawn by | What it shows |',
    '| --- | --- | --- |'
  )
  for (const state of spec.states) {
    lines.push(`| \`${state.name}\` | ${state.drawn} | ${cell(state.description)} |`)
  }
  lines.push('', '## Behavior', '')
  for (const behavior of spec.behavior) {
    lines.push(`- **${behavior.name}**: ${behavior.description}`)
    for (const outcome of behavior.outcomes) {
      lines.push(
        `  - ${outcome.description}${outcome.kind === 'accessibility' ? ' (accessibility)' : ''}`
      )
    }
  }
  lines.push('', '## Motion', '')
  if (spec.motion.kind === 'none') lines.push('Nothing on it animates.')
  if (spec.motion.kind === 'deferred') lines.push('Its motion is not specified yet.')
  if (spec.motion.kind === 'motion') {
    if (spec.motion.drawnBy) {
      lines.push(`Drawn by \`${spec.motion.drawnBy}\`; the spec records what it does.`, '')
    }
    for (const row of spec.motion.rows) {
      lines.push(
        `- **${row.name}**: ${row.description}`,
        `  - Duration \`${row.duration}\`, easing \`${row.easing}\``,
        `  - Reduced motion: ${row.reducedMotion}`
      )
    }
  }
  return lines.join('\n')
}
