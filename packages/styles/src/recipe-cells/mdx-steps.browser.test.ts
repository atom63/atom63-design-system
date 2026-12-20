// MdxSteps' golden cells (packages/design/generated/mdx-steps.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/steps/steps.css'
import table from '../../../design/generated/mdx-steps.cells.json'
import binding from '../../../mdx/src/blocks/steps/steps.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** One step as the web binding draws a cell: the number badge, then the body. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'mdx-steps'
  const step = document.createElement('li')
  step.className = 'mdx-steps-step'
  const number = document.createElement('span')
  number.className = 'mdx-steps-number'
  number.textContent = '1'
  const body = document.createElement('div')
  body.textContent = 'Install the package'
  const probe = document.createElement('i')
  step.append(number, body, probe)
  root.append(step)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, step, number }, probes: { step: probe } })
}

describe('MdxSteps golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
