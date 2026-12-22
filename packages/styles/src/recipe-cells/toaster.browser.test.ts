// Toaster's golden cells (packages/design/generated/toaster.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/toaster.cells.json'
import binding from '../../../ui-react/src/components/toaster/toaster.binding.json'
import { toastRecipeStyle } from '../../../ui-react/src/components/toaster/toaster-style'
import { checkCells, host, type Drawn } from './cells'

/**
 * A toast as the web binding draws a cell, in the markup Sonner renders: the host list, and in it
 * a toast with the variant's class, the tone as Sonner's data-type, the status tint as its
 * data-rich-colors and the recipe's inline style for the variant (as Toaster passes it to
 * Sonner), holding an icon with its glyph, the message and its
 * description, a cancel, an action and a close button. The toast holds a probe for its slots.
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, tone, tint] = id.split('/') as [keyof typeof toastRecipeStyle, string, string]
  const element = (tag: string, attribute?: string) => {
    const made = document.createElement(tag)
    if (attribute) made.setAttribute(attribute, '')
    return made
  }
  const root = element('ol')
  root.className = 'a63-Toaster'
  const toast = element('li', 'data-sonner-toast')
  toast.className = `a63-Toast a63-Toast--${variant}`
  toast.dataset.type = tone
  if (tint === 'status') toast.dataset.richColors = 'true'
  Object.assign(toast.style, toastRecipeStyle[variant])
  const icon = element('div', 'data-icon')
  const glyph = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.append(glyph)
  const content = element('div', 'data-content')
  const title = element('div', 'data-title')
  title.textContent = 'Saved'
  const description = element('div', 'data-description')
  description.textContent = 'Your draft is safe.'
  content.append(title, description)
  const cancel = element('button', 'data-cancel')
  const action = element('button', 'data-button')
  const close = element('button', 'data-close-button')
  for (const button of [cancel, action, close]) (button as HTMLButtonElement).type = 'button'
  const probe = document.createElement('i')
  toast.append(icon, content, cancel, action, close, probe)
  root.append(toast)
  host.replaceChildren(root)
  return {
    elements: {
      root,
      toast,
      icon,
      glyph: glyph as unknown as HTMLElement,
      message: title,
      description,
      cancel,
      'close-button': close,
      action,
    },
    probes: { toast: probe },
  }
}

describe('Toaster golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
