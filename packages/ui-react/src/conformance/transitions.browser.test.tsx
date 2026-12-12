// The transition cases of packages/design, run in Chromium (run.tsx): every component, those
// whose transitions need layout included.
import '../styles/index.css'

import transitions from '../../../design/generated/transitions.json'
import { type TransitionCase, runTransitions } from './run'

runTransitions(transitions.cases as TransitionCase[], 'Chromium', () => true)
