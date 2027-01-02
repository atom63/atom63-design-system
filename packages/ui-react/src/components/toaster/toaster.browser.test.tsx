// Where the inverse toast stands on a phone, measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import '../../styles/index.css'

import { act, render, waitFor } from '@testing-library/react'
import { page, userEvent } from 'vitest/browser'

import { UIProvider } from '../../.'
import { toast, Toaster, type ToasterProps } from './index'

const SHORT = 'Saved'
const LONG = 'The film is exported and copied to the shared folder of the spring launch'

async function pill(width: number, message: string, props: ToasterProps, dir: 'ltr' | 'rtl') {
  await page.viewport(width, 640)
  document.documentElement.dir = dir
  const { unmount } = render(
    <UIProvider>
      <Toaster dir={dir} {...props} />
    </UIProvider>
  )
  act(() => {
    toast(message, { duration: Number.POSITIVE_INFINITY })
  })
  const element = await waitFor(() => {
    const node = document.querySelector<HTMLElement>('[data-sonner-toast][data-mounted="true"]')
    if (!node) throw new Error('no toast yet')
    return node
  })
  const { left, right, width: size } = element.getBoundingClientRect()
  toast.dismiss()
  unmount()
  return { end: width - right, size, start: left }
}

describe('Toaster on a phone', () => {
  afterEach(async () => {
    document.documentElement.removeAttribute('dir')
    await page.viewport(1024, 768)
  })

  describe.each([320, 390])('inverse at %ipx', width => {
    it.each(['ltr', 'rtl'] as const)('hugs a short message in the middle (%s)', async dir => {
      const at = await pill(width, SHORT, { position: 'bottom-center', variant: 'inverse' }, dir)
      expect(at.size).toBeLessThan(width / 2)
      expect(Math.abs(at.start - at.end)).toBeLessThanOrEqual(1)
    })

    it.each(['ltr', 'rtl'] as const)('keeps a long one off both edges (%s)', async dir => {
      const at = await pill(width, LONG, { position: 'bottom-center', variant: 'inverse' }, dir)
      expect(at.start).toBeGreaterThanOrEqual(15)
      expect(at.end).toBeGreaterThanOrEqual(15)
      expect(Math.abs(at.start - at.end)).toBeLessThanOrEqual(1)
    })
  })

  it.each([
    ['bottom-left', 'start'],
    ['bottom-right', 'end'],
  ] as const)('stands at the edge its position names: %s', async (position, side) => {
    const at = await pill(390, SHORT, { position, variant: 'inverse' }, 'ltr')
    expect(at[side]).toBe(16)
  })

  it('leaves the default toast as wide as the screen allows', async () => {
    const at = await pill(390, SHORT, { position: 'bottom-center' }, 'ltr')
    expect([at.start, at.end]).toEqual([16, 16])
  })
})

describe('inverse Toaster buttons', () => {
  it('draws the action as words after the icon, and every part readable on the pill', async () => {
    const { unmount } = render(
      <UIProvider mode="light" theme="modern">
        <Toaster position="bottom-center" variant="inverse" />
      </UIProvider>
    )
    act(() => {
      toast.success('Saved', {
        action: { label: 'Undo', onClick: () => {} },
        cancel: { label: 'Cancel', onClick: () => {} },
        closeButton: true,
        description: 'It is in the list',
        duration: Number.POSITIVE_INFINITY,
      })
    })
    const pill = await waitFor(() => {
      const node = document.querySelector<HTMLElement>('[data-sonner-toast][data-mounted="true"]')
      if (!node) throw new Error('no toast yet')
      return node
    })
    const find = (selector: string) => {
      const node = pill.querySelector<HTMLElement>(selector)
      if (!node) throw new Error(`no ${selector}`)
      return node
    }
    const action = find('[data-button]:not([data-cancel])')
    for (const button of [action, find('[data-cancel]')]) {
      expect(getComputedStyle(button).backgroundColor).toBe('rgba(0, 0, 0, 0)')
      expect(button.getBoundingClientRect().left).toBeGreaterThan(
        find('[data-icon]').getBoundingClientRect().right
      )
    }
    expect(getComputedStyle(action).color).toBe(getComputedStyle(pill).color)
    const canvas = document.createElement('canvas').getContext('2d')
    if (!canvas) throw new Error('no canvas')
    const luminance = (color: string) => {
      canvas.fillStyle = color
      canvas.fillRect(0, 0, 1, 1)
      const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map(value => {
        const unit = value / 255
        return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const contrast = (a: string, b: string) => {
      const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
      return (high + 0.05) / (low + 0.05)
    }
    const fill = getComputedStyle(pill).backgroundColor
    for (const selector of ['[data-description]', '[data-cancel]', '[data-close-button]']) {
      expect(contrast(getComputedStyle(find(selector)).color, fill), selector).toBeGreaterThan(4.5)
    }
    const close = find('[data-close-button]')
    await userEvent.hover(close)
    await Promise.all(close.getAnimations().map(animation => animation.finished))
    const { backgroundColor, color } = getComputedStyle(close)
    expect(contrast(color, backgroundColor), 'the × stays under the pointer').toBeGreaterThan(4.5)
    toast.dismiss()
    unmount()
  })
})
