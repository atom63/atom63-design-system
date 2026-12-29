// What the browser's own scrollbar draws where scrollbars take room, as on Windows: a thumb, with no
// track and no arrows. Playwright hides scrollbars by default, which is how a grey track went unseen;
// vitest.browser.config.ts shows them for Chromium.
import '@atom63/styles'
import '../styles/index.css'

import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { page, server, userEvent } from 'vitest/browser'

import { Atom63Theme } from '../atom63-theme'
import { Table, TableBody, TableCell, TableRow } from '../components/table/table'
import { UIProvider } from '../provider'

/** The colours an element draws along a vertical line, top to bottom, one per device pixel. */
async function colorsDown(element: HTMLElement, x: number): Promise<string[]> {
  const base64 = await page.elementLocator(element).screenshot({ save: false })
  const image = new Image()
  image.src = `data:image/png;base64,${base64}`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('no canvas')
  context.drawImage(image, 0, 0)
  const scale = image.width / element.offsetWidth
  const { data } = context.getImageData(Math.round(x * scale), 0, 1, image.height)
  return Array.from({ length: image.height }, (_, y) => data.slice(y * 4, y * 4 + 3).join(' '))
}

function Scroller({ className }: { className?: string }) {
  return (
    <div
      className={className}
      data-testid="scroller"
      style={{ background: 'rgb(255, 255, 255)', height: 200, overflow: 'auto', width: 200 }}
    >
      <div style={{ height: 800 }} />
    </div>
  )
}

describe.skipIf(server.browser !== 'chromium')('the scrollbar of the browser', () => {
  afterEach(() => document.documentElement.removeAttribute('data-a63-scrollbars'))

  it.each<[string, ReactElement]>([
    ['UIProvider', <UIProvider key="provider">{<Scroller />}</UIProvider>],
    ['Atom63Theme', <Atom63Theme key="theme">{<Scroller />}</Atom63Theme>],
  ])('draws a thumb with no track and no arrows under %s', async (_, ui) => {
    const { getByTestId } = render(ui)
    const scroller = getByTestId('scroller')
    const room = scroller.offsetWidth - scroller.clientWidth
    expect(document.documentElement.getAttribute('data-a63-scrollbars')).toBe('classic')
    // As wide as the ScrollArea's: an 8px thumb, 2px in from both sides.
    expect(room).toBe(12)

    const colors = await colorsDown(scroller, scroller.clientWidth + room / 2)
    // At rest the thumb is the top quarter. Below it nothing is drawn, down to the end.
    expect(colors[Math.round(colors.length / 8)]).not.toBe('255 255 255')
    expect(new Set(colors.slice(Math.round(colors.length / 3)))).toEqual(new Set(['255 255 255']))
  })

  it('scrollbar-reveal shows the bar only under the pointer, in the same room', async () => {
    const { getByTestId } = render(
      <UIProvider>
        <Scroller className="scrollbar-reveal" />
        <button type="button">Elsewhere</button>
      </UIProvider>
    )
    const scroller = getByTestId('scroller')
    const x = scroller.clientWidth + 6
    const thumb = async () => (await colorsDown(scroller, x))[25]
    await userEvent.hover(page.getByRole('button'))
    expect(new Set(await colorsDown(scroller, x))).toEqual(new Set(['255 255 255']))
    await userEvent.hover(scroller)
    await expect.poll(thumb).not.toBe('255 255 255')
    expect(scroller.offsetWidth - scroller.clientWidth).toBe(12)
  })

  it('a wide Table scrolls with the same bar', () => {
    const { container } = render(
      <UIProvider style={{ width: 200 }}>
        <Table>
          <TableBody>
            <TableRow>
              <TableCell style={{ minWidth: 600 }}>Wide</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </UIProvider>
    )
    const scroller = container.querySelector<HTMLElement>('.a63-Table-container')
    if (!scroller) throw new Error('no table container')
    expect(scroller.offsetHeight - scroller.clientHeight).toBe(12)
    expect(getComputedStyle(scroller, '::-webkit-scrollbar-track').backgroundColor).toBe(
      'rgba(0, 0, 0, 0)'
    )
  })
})
