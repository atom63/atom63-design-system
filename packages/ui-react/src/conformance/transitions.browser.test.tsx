// The transition cases of packages/design, run in a browser (run.tsx): every component, those
// whose transitions need layout included.
import '../styles/index.css'

import transitions from '../../../design/generated/transitions.json'
import { type TransitionCase, runTransitions } from './run'

// user-event's pointer is not one the browser knows, and Firefox refuses to capture it.
vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => undefined)

runTransitions(transitions.cases as TransitionCase[], 'browser', () => true)
