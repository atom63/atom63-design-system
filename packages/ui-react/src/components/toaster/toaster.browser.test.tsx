// Where the inverse toast stands on a phone, measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import '../../styles/index.css'

import { act, render, waitFor } from '@testing-library/react'
import { cdp, page, server, userEvent } from 'vitest/browser'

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

/** An open inverse toast with its icon and an action. */
async function inverse(options: Parameters<typeof toast>[1] = {}) {
  await page.viewport(390, 640)
  document.documentElement.dir = 'ltr'
  const { unmount } = render(
    <UIProvider mode="light">
      <Toaster position="bottom-center" variant="inverse" />
    </UIProvider>
  )
  act(() => {
    toast.success('Saved', {
      action: { label: 'Undo', onClick: () => {} },
      duration: Number.POSITIVE_INFINITY,
      ...options,
    })
  })
  const pill = await waitFor(() => {
    const node = document.querySelector<HTMLElement>('[data-sonner-toast][data-mounted="true"]')
    if (!node) throw new Error('no toast yet')
    return node
  })
  await Promise.all(pill.getAnimations().map(animation => animation.finished))
  return {
    close: () => {
      toast.dismiss()
      unmount()
    },
    find: (selector: string) => {
      const node = pill.querySelector<HTMLElement>(selector)
      if (!node) throw new Error(`no ${selector}`)
      return node
    },
    pill,
  }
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
  it('draws the action as a faint capsule after the icon, and every part readable', async () => {
    const {
      find,
      pill,
      close: leave,
    } = await inverse({
      cancel: { label: 'Cancel', onClick: () => {} },
      description: 'It is in the list',
    })
    const action = find('[data-button]:not([data-cancel])')
    for (const button of [action, find('[data-cancel]')]) {
      expect(button.getBoundingClientRect().left).toBeGreaterThan(
        find('[data-icon]').getBoundingClientRect().right
      )
    }
    expect(getComputedStyle(find('[data-cancel]')).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(action).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(action).backgroundColor).not.toBe(
      getComputedStyle(pill).backgroundColor
    )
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
    expect(
      contrast(getComputedStyle(action).color, getComputedStyle(action).backgroundColor)
    ).toBeGreaterThan(4.5)
    leave()
  })

  it('sets a button 4px from the end, the top and the bottom of a one-line toast', async () => {
    const { close, find, pill } = await inverse()
    const outer = pill.getBoundingClientRect()
    const inner = find('[data-button]').getBoundingClientRect()
    expect(outer.height).toBe(40)
    expect(inner.top - outer.top).toBeCloseTo(4, 1)
    expect(outer.bottom - inner.bottom).toBeCloseTo(4, 1)
    expect(outer.right - inner.right).toBeCloseTo(4, 1)
    close()
  })

  it('has no close button on a toast that cannot be dismissed', async () => {
    const { close, find } = await inverse({ dismissible: false })
    expect(getComputedStyle(find('[data-close-button]')).display).toBe('none')
    close()
  })

  it('keeps the close button for the keyboard', async () => {
    const { close, find } = await inverse()
    const button = find('[data-close-button]')
    expect(getComputedStyle(button).opacity).toBe('0')
    expect(getComputedStyle(button).pointerEvents).toBe('none')
    await userEvent.keyboard('{Shift}')
    button.focus()
    await waitFor(() => expect(getComputedStyle(button).opacity).toBe('1'))
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(document.querySelector('[data-sonner-toast]')).toBeNull())
    close()
  })

  it.runIf(server.browser === 'chromium').each(['mouse', 'touch'] as const)(
    'leaves when a %s drags it to the edge',
    async pointer => {
      const { close, find } = await inverse()
      // Words selected on the page do not stop it.
      const words = document.body.appendChild(document.createElement('p'))
      words.textContent = 'Selected before'
      window.getSelection()?.selectAllChildren(words)
      const { height, left, top } = find('[data-title]').getBoundingClientRect()
      const frame = window.frameElement?.getBoundingClientRect()
      const at = (step: number) => ({
        x: left + 8 + (frame?.left ?? 0),
        y: top + height / 2 + step * 20 + (frame?.top ?? 0),
      })
      for (const step of [0, 1, 2, 3, 4]) {
        await (pointer === 'mouse'
          ? cdp().send('Input.dispatchMouseEvent', {
              ...at(step),
              button: 'left',
              clickCount: 1,
              type: step === 0 ? 'mousePressed' : step === 4 ? 'mouseReleased' : 'mouseMoved',
            })
          : cdp().send('Input.dispatchTouchEvent', {
              touchPoints: step === 4 ? [] : [at(step)],
              type: step === 0 ? 'touchStart' : step === 4 ? 'touchEnd' : 'touchMove',
            }))
      }
      await waitFor(() => expect(document.querySelector('[data-sonner-toast]')).toBeNull())
      words.remove()
      close()
    }
  )
})
