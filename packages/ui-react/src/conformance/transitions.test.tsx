// The transition cases of packages/design, run in jsdom (run.tsx). Components whose transitions
// need layout (Carousel scrolls by measuring its slides) run only in a browser,
// transitions.browser.test.tsx.
import transitions from '../../../design/generated/transitions.json'
import { type TransitionCase, runTransitions } from './run'
import { needsLayout } from './fixtures'

// Every browser reads focus()'s preventScroll option, and Base UI returns focus after an outside
// press only where it does; jsdom ignores the option, so read it here as a browser would.
const nativeFocus = HTMLElement.prototype.focus
HTMLElement.prototype.focus = function focus(options?: FocusOptions) {
  void options?.preventScroll
  nativeFocus.call(this, options)
}

runTransitions(
  transitions.cases as TransitionCase[],
  'jsdom',
  component => !needsLayout.has(component)
)
