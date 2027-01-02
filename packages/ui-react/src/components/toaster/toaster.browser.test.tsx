// Where the inverse toast stands on a phone, measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import '../../styles/index.css'

import { act, render, waitFor } from '@testing-library/react'
import { page } from 'vitest/browser'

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
