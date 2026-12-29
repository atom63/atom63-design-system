// What a theme's shades must keep apart, and what a label's clip box must not cut, measured in a browser: jsdom paints nothing.
import '@atom63/styles'
import '@atom63/styles/themes/aqua'
import '@atom63/styles/themes/macos'
import '@atom63/styles/themes/retro'
import '@atom63/styles/themes/terminal'
import '@atom63/styles/themes/windows'
import '../styles/index.css'

import { themes } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'

import { Badge } from '../components/badge'
import { Frame, FramePanel } from '../components/frame'
import { SegmentedControl } from '../components/segmented-control'
import { Toggle } from '../components/toggle'
import { UIProvider } from '../.'

const px = (value: string) => Number.parseFloat(value)

function context() {
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('no canvas')
  return ctx
}

/** WCAG relative luminance of an element's fill. */
function luminance(element: Element) {
  const ctx = context()
  ctx.fillStyle = getComputedStyle(element).backgroundColor
  ctx.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = [...ctx.getImageData(0, 0, 1, 1).data].map(channel => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** How far the lowest descender reaches past the box that clips the text, in px. */
function cutOff(label: Element) {
  const style = getComputedStyle(label)
  const ctx = context()
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  const text = ctx.measureText('gjpqy')
  const line = px(style.lineHeight)
  const baseline =
    (line - text.fontBoundingBoxAscent - text.fontBoundingBoxDescent) / 2 +
    text.fontBoundingBoxAscent
  return baseline + text.actualBoundingBoxDescent - line - px(style.paddingBottom)
}

function part(root: Element, selector: string) {
  const element = root.querySelector(selector)
  if (!element) throw new Error(`no ${selector}`)
  return element
}

// Retro and Terminal are not here: they part the two with a drawn edge.
describe.each(['modern', 'aqua', 'macos', 'windows'] as const)('in %s', theme => {
  it.each(['light', 'dark'] as const)('a Frame panel stands apart from its tray in %s', mode => {
    const { container } = render(
      <UIProvider mode={mode} theme={theme}>
        <Frame>
          <FramePanel>Panel</FramePanel>
        </Frame>
      </UIProvider>
    )
    const panel = part(container, '.a63-Frame-panel')
    const [a, b] = [luminance(part(container, '.a63-Frame')), luminance(panel)]
    const step = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    // The theme's fills are far enough apart, or it draws the panel's edge as a hairline.
    const hairline = / 0px 0px 0px 1px/.test(getComputedStyle(panel).boxShadow)
    expect(step > 1.09 || hairline, `fills ${step.toFixed(3)}:1, no hairline`).toBe(true)
  })
})

describe.each(themes)('in %s', theme => {
  it('a label keeps its descenders', () => {
    const { container } = render(
      <UIProvider theme={theme}>
        <Badge>Warning</Badge>
        <Toggle>Aligned</Toggle>
        <SegmentedControl
          aria-label="Mode"
          defaultValue="light"
          items={[
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
          ]}
        />
      </UIProvider>
    )
    for (const label of ['.a63-Badge-label', '.a63-Toggle-content', '.a63-SegmentedControl-label'])
      expect(cutOff(part(container, label)), label).toBeLessThanOrEqual(0)
  })
})
