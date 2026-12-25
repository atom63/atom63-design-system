import {
  FORCE_ATTRIBUTE,
  forcedSelector,
  type PseudoState,
  pseudoStatesIn,
  waitsForPseudoState,
  widenedSelector,
} from './figure-selectors'

/*
 * Draws a pointer or keyboard state without a pointer or a keyboard. Every rule that waits for
 * `:hover`, `:active` or a focus pseudo-class also answers to an attribute, in the same place in
 * the cascade, so a figure shows what the component's own stylesheet draws in that state and
 * nothing is written twice. Only elements a figure marks carry the attribute.
 */

const done = new WeakSet<CSSStyleSheet>()

function forceRule(rule: CSSStyleRule) {
  if (pseudoStatesIn(rule.selectorText).length === 0) return
  // The browser keeps the old selector when the new one is invalid (after a scrollbar part).
  rule.selectorText = widenedSelector(rule.selectorText)
}

type RuleContainer = CSSStyleSheet | CSSGroupingRule

function forceRules(container: RuleContainer) {
  for (let index = container.cssRules.length - 1; index >= 0; index -= 1) {
    const rule = container.cssRules[index]
    if (rule instanceof CSSStyleRule) {
      forceRule(rule)
    } else if (
      rule instanceof CSSMediaRule &&
      /hover:\s*hover/.test(rule.conditionText) &&
      !window.matchMedia(rule.conditionText).matches
    ) {
      // A touchscreen skips the hover rules: give the figure its own copy outside the query.
      const copies = [...rule.cssRules].filter(inner => inner instanceof CSSStyleRule)
      for (const inner of copies.reverse()) {
        if (!waitsForPseudoState(inner.selectorText)) continue
        container.insertRule(
          `${forcedSelector(inner.selectorText)} { ${inner.style.cssText} }`,
          index + 1
        )
      }
    } else if (rule instanceof CSSGroupingRule) {
      forceRules(rule)
    }
  }
}

/** Safe to call again: a stylesheet a later page loads is picked up, a known one is skipped. */
export function enableForcedStates() {
  for (const sheet of document.styleSheets) {
    if (done.has(sheet)) continue
    done.add(sheet)
    try {
      forceRules(sheet)
    } catch {
      // A stylesheet from another origin can't be read, and holds none of the components.
    }
  }
}

function add(element: Element, pseudo: PseudoState) {
  const forced = new Set((element.getAttribute(FORCE_ATTRIBUTE) ?? '').split(' ').filter(Boolean))
  if (forced.has(pseudo)) return
  forced.add(pseudo)
  element.setAttribute(FORCE_ATTRIBUTE, [...forced].join(' '))
}

/** Puts an element in a state as the browser would: its ancestors are hovered or hold focus too. */
export function forceState(element: Element, pseudo: PseudoState, stage: Element) {
  add(element, pseudo)
  const focuses = pseudo === 'focus-visible' || pseudo === 'focus' || pseudo === 'focus-within'
  if (pseudo === 'focus-visible') add(element, 'focus')
  const inherited = focuses ? 'focus-within' : pseudo
  if (focuses) add(element, 'focus-within')
  for (let node = element.parentElement; node && node !== stage; node = node.parentElement) {
    add(node, inherited)
  }
}
