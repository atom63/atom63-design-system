/**
 * The runtime check of the composition policy `accent-cues` (ADR 0010, Phase
 * 6; packages/design/policies/composition.json): a view spends the accent on
 * one or two cues, so the cue it marks still stands out.
 *
 * A view is a template story (a page or a block a product copies), or each
 * theme of its theme matrix; a component story is a specimen sheet, not a
 * view, and is not counted. A cue is what the brand colour paints: a primary
 * Button, a link-styled Button, anything set to `tone="accent"` (a selection,
 * Slider, Progress, menu), and a product's own element filled with
 * `--a63-action-primary` or drawn in `--a63-text-accent`. A link inside a
 * sentence is part of the text, not a cue. Nested paint is one cue: a
 * primary Button's label is the Button. A checked checkbox, radio or switch is
 * form state the system paints in the accent, as the platform's
 * `accent-color` does, not a cue the view chose. So is a neutral selection,
 * Slider or Progress in a theme that paints those in the accent (macOS, Windows).
 */
import composition from '../../../packages/design/policies/composition.json'
import { toRgba } from './boundaries'
import { describeElement, isInlineInText, isVisible } from './rules'

export interface AccentViolation {
  rule: 'accent-cues'
  element: string
  detail: string
}

const policy = composition.policies.find(item => item.id === 'accent-cues')
if (!policy || !('max' in policy) || typeof policy.max !== 'number') {
  throw new Error('packages/design/policies/composition.json: accent-cues needs a max')
}
/** The most accent cues a view may show (policy `accent-cues`). */
export const ACCENT_BUDGET = policy.max

/** The system's components drawn in the accent, by the props that ask for it. */
const MARKED_CUES = [
  '[data-slot="button"][data-variant="primary"]',
  '[data-slot="button"][data-variant="link"]',
  '[data-tone="accent"]',
].join(', ')

/** Choice controls, whose checked state the system paints in the accent. */
const CHOICE_SELECTOR = '[role="checkbox"], [role="radio"], [role="switch"]'

/** The parts a theme may paint in the accent with no `tone="accent"` asked for. */
const NEUTRAL_PARTS = [
  '.a63-Progress-indicator',
  '.a63-Slider-indicator',
  '.a63-SegmentedControl-indicator',
  '.a63-Tabs-indicator',
].join(', ')

/** A theme scope of the theme matrix starts a view of its own. */
const VIEW_SELECTOR = '[data-a63-theme]'

type Rgba = [number, number, number, number]

const same = (a: Rgba | null, b: Rgba | null) =>
  a !== null && b !== null && a[3] > 0 && a.every((channel, index) => channel === b[index])

/** The accent fill and text colours as they resolve inside `root`. */
function accentColours(root: Element) {
  const probe = root.ownerDocument.createElement('span')
  probe.style.display = 'none'
  probe.style.backgroundColor = 'var(--a63-action-primary)'
  probe.style.color = 'var(--a63-text-accent)'
  root.append(probe)
  try {
    const style = getComputedStyle(probe)
    return { fill: toRgba(style.backgroundColor), text: toRgba(style.color) }
  } finally {
    probe.remove()
  }
}

function hasOwnText(element: Element) {
  return [...element.childNodes].some(
    node => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim().length > 0
  )
}

/** Whether `element` is painted in the accent by the product's own styles. */
function paintedAccent(element: Element, colours: ReturnType<typeof accentColours>) {
  const style = getComputedStyle(element)
  if (same(toRgba(style.backgroundColor), colours.fill)) return true
  const drawn = hasOwnText(element) || element instanceof SVGSVGElement
  return drawn && same(toRgba(style.color), colours.text)
}

/** The views in `root`: each theme scope, and `root` itself for what lies outside them. */
function views(root: Element): Element[] {
  return [root, ...root.querySelectorAll(VIEW_SELECTOR)]
}

/** The nearest view that holds `element`. */
function viewOf(element: Element, root: Element): Element {
  return element.parentElement?.closest(VIEW_SELECTOR) ?? root
}

/** The accent cues of each view in `root`, over budget only. */
export function checkAccentCues(root: Element): AccentViolation[] {
  const byView = new Map<Element, Element[]>()
  for (const view of views(root)) {
    const colours = accentColours(view)
    const cues: Element[] = []
    for (const element of [view, ...view.querySelectorAll('*')]) {
      if (viewOf(element, root) !== view && element !== view) continue
      if (cues.some(cue => cue.contains(element))) continue
      if (!isVisible(element)) continue
      const marked = element.matches(MARKED_CUES)
      if (element.matches(NEUTRAL_PARTS) && !element.closest(MARKED_CUES)) continue
      if (!marked && (element.closest(CHOICE_SELECTOR) || !paintedAccent(element, colours))) {
        continue
      }
      // A link inside a sentence is part of the text.
      const link = element.closest('a, [role="link"]')
      if (link && isInlineInText(link)) continue
      cues.push(marked ? element : (element.closest(MARKED_CUES) ?? element))
    }
    byView.set(view, cues)
  }
  const violations: AccentViolation[] = []
  for (const [view, cues] of byView) {
    if (cues.length <= ACCENT_BUDGET) continue
    violations.push({
      rule: 'accent-cues',
      element: view === root ? 'view' : `view ${describeView(view)}`,
      detail: `${cues.length} accent cues (budget ${ACCENT_BUDGET}): ${cues
        .map(describeElement)
        .join(', ')}`,
    })
  }
  return violations
}

function describeView(view: Element) {
  const theme = view.getAttribute('data-a63-theme')
  const mode = view.getAttribute('data-a63-mode')
  return [theme, mode].filter(Boolean).join('/')
}
