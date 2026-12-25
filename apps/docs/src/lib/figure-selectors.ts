/**
 * Finds a component's parts and states in a rendered instance, through the web binding its
 * stylesheet is generated from (`<name>.binding.json`: the root class, each part's selector, the
 * selectors of each state). The figures on a component page mark parts and force states with
 * these, so a part or a state the binding renames moves in the figure too.
 */

type BindingPart = string | { at: string } | { in: string; selector: string }
type StateOn = { part?: string; selectors: string[] }
type BindingState = string[] | StateOn | StateOn[]

export interface FigureBinding {
  parts?: Record<string, BindingPart>
  root: string | string[]
  states?: Record<string, BindingState>
}

export const PSEUDO_STATES = ['focus-visible', 'focus-within', 'focus', 'hover', 'active'] as const
export type PseudoState = (typeof PSEUDO_STATES)[number]

/** `\:` is an escaped colon in a utility's class name (`hover\:bg-muted`), not a pseudo-class. */
const PSEUDO = /(?<![\\:]):(focus-visible|focus-within|focus|hover|active)(?![\w-])/g

export const FORCE_ATTRIBUTE = 'data-figure-force'

/** A selector that also matches while the pseudo-class is forced: `:hover` as an attribute. */
export function forcedSelector(selector: string): string {
  return selector.replace(PSEUDO, `[${FORCE_ATTRIBUTE}~="$1"]`)
}

/**
 * A selector that matches in the real state and in the forced one. It widens each pseudo-class where
 * it stands, so `:not(:hover)` still stops matching under a real pointer; `:is()` keeps the weight.
 */
export function widenedSelector(selector: string): string {
  return selector.replace(PSEUDO, `:is(:$1, [${FORCE_ATTRIBUTE}~="$1"])`)
}

/** Whether a selector needs a pseudo-class to match, rather than only its absence. */
export function waitsForPseudoState(selector: string): boolean {
  return pseudoStatesIn(selector.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '')).length > 0
}

export function pseudoStatesIn(selector: string): PseudoState[] {
  return [...new Set([...selector.matchAll(PSEUDO)].map(match => match[1] as PseudoState))]
}

/** A pseudo-element is drawn by its element, so the element stands for it. */
function withoutPseudoElement(selector: string): string {
  return selector.replace(/::[\w-]+(\([^)]*\))?/g, '').trim()
}

/** `.a63-X` + ` .part` for each root; an empty part is the root itself. */
function joined(roots: readonly string[], part: string): string[] {
  return roots.map(root => withoutPseudoElement(root + part))
}

/** The selectors a part is drawn by, or none when the binding does not bind it. */
export function bindingPartSelectors(binding: FigureBinding, part: string): string[] {
  const roots = [binding.root].flat()
  const bound = binding.parts?.[part]
  if (bound === undefined) return part === 'root' ? roots : []
  if (typeof bound === 'string') return joined(roots, bound)
  if ('at' in bound) return [withoutPseudoElement(bound.at)]
  return joined(bindingPartSelectors(binding, bound.in), bound.selector)
}

export interface StateTarget {
  /** Selectors of the element that is in the state, once forced. */
  matches: string[]
  /** Selectors of the element the state is put on. */
  on: string[]
  /** What to force there; empty when the state is an attribute the sample sets by itself. */
  pseudo: PseudoState[]
}

const PSEUDO_FOR_STATE: Record<string, PseudoState> = {
  'focus-visible': 'focus-visible',
  'focus-within': 'focus-within',
  hover: 'hover',
  pressed: 'active',
}

/** How a state is reached: the binding's selectors, or the pseudo-class its name stands for. */
export function stateTarget(binding: FigureBinding, state: string): StateTarget | null {
  const bound = binding.states?.[state]
  if (!bound) {
    const pseudo = PSEUDO_FOR_STATE[state]
    if (!pseudo) return null
    const on = [binding.root].flat()
    return { matches: joined(on, forcedSelector(`:${pseudo}`)), on, pseudo: [pseudo] }
  }
  // A state drawn on several parts at once is put on the first.
  const first = Array.isArray(bound) ? bound[0] : bound
  if (first === undefined) return null
  const { part, selectors }: StateOn =
    typeof first === 'string' ? { selectors: bound as string[] } : first
  // No part means the element the stylesheet starts from, which the binding may name otherwise:
  // Input's `root` part is the text field, and its states sit on the box around it.
  const on = part === undefined ? [binding.root].flat() : bindingPartSelectors(binding, part)
  return {
    matches: selectors.flatMap(selector => joined(on, forcedSelector(selector))),
    on,
    pseudo: pseudoStatesIn(selectors.join(' ')),
  }
}

/** `focus-visible` → `Focus visible`. */
export function figureLabel(name: string): string {
  const words = name.replaceAll('-', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
