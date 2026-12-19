// ColorSlider's golden cells (packages/design/generated/color-slider.cells.json) against Chromium;
// see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/components/slider/slider.css'
import '../../../ui-react/src/theme/controls/color-slider-control.css'
import table from '../../../design/generated/color-slider.cells.json'
import binding from '../../../ui-react/src/theme/controls/color-slider-control.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** The colour slider as the web binding draws a cell: the system Slider inside, with its thumb. */
function draw(): Promise<Drawn> {
  const element = (className: string) => {
    const node = document.createElement('div')
    node.className = className
    return node
  }
  const root = element('a63-ColorSlider')
  const slider = element('a63-Slider')
  const control = element('a63-Slider-control')
  const track = element('a63-Slider-track')
  const thumb = element('a63-Slider-thumb')
  const probe = document.createElement('i')
  track.append(thumb)
  control.append(track)
  slider.append(control, probe)
  root.append(slider)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, slider, thumb }, probes: { slider: probe } })
}

describe('ColorSlider golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 2 })
})
