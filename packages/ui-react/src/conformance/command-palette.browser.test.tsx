// The highlighted Command row is the only mark of what Enter runs, so it must stand off the ground
// under the rows in every theme and mode; and macOS draws the palette as Spotlight. Measured in a
// browser.
import '@atom63/styles'
import '@atom63/styles/themes/aqua'
import '@atom63/styles/themes/macos'
import '@atom63/styles/themes/modern'
import '@atom63/styles/themes/retro'
import '@atom63/styles/themes/terminal'
import '@atom63/styles/themes/windows'
import '../styles/index.css'

import { render } from '@testing-library/react'

import { Card } from '../components/card'
import {
  Command,
  CommandDialog,
  CommandDialogPopup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSearchField,
} from '../components/command'

/** What a stack of fills paints, as sRGB channels from 0 to 255. */
function painted(...fills: string[]): number[] {
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) {
    throw new Error('No 2d context')
  }
  for (const fill of fills) {
    context.fillStyle = fill
    context.fillRect(0, 0, 1, 1)
  }
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
}

const fill = (element: Element) => getComputedStyle(element).backgroundColor

const root = document.documentElement

/** The palette mounts on the body, so the theme and mode go on the document. */
async function palette(theme: string | undefined, mode: 'dark' | 'light') {
  if (theme) {
    root.dataset.a63Theme = theme
  }
  root.classList.add(mode)
  const rows = ['Home', 'Work']
  const { findByRole } = render(
    <CommandDialog open>
      <CommandDialogPopup>
        <Command items={rows}>
          <CommandInput placeholder="Search" />
          <CommandPanel>
            <CommandList>
              {(row: string) => (
                <CommandItem key={row} value={row}>
                  {row}
                </CommandItem>
              )}
            </CommandList>
          </CommandPanel>
        </Command>
      </CommandDialogPopup>
    </CommandDialog>
  )
  const popup = await findByRole('dialog')
  const part = (slot: string) => {
    const element = popup.querySelector<HTMLElement>(slot)
    if (!element) {
      throw new Error(`Nothing at ${slot}`)
    }
    return element
  }
  await expect.poll(() => popup.querySelector('.a63-Command-item[data-highlighted]')).toBeTruthy()
  return { part, popup }
}

const themes = [undefined, 'aqua', 'macos', 'modern', 'retro', 'terminal', 'windows']

afterEach(() => {
  delete root.dataset.a63Density
  delete root.dataset.a63Theme
  root.classList.remove('dark', 'light')
})

describe.each(['light', 'dark'] as const)('Command in %s mode', mode => {
  it.each(themes)('theme %s: the highlighted row stands off its ground', async theme => {
    const { part, popup } = await palette(theme, mode)
    const page = mode === 'dark' ? '#000' : '#fff'
    const ground = [page, fill(popup), fill(part('.a63-Command-panel'))]
    const row = part('.a63-Command-item[data-highlighted]')
    const rest = painted(...ground)
    const lit = painted(...ground, fill(row))
    const step = Math.max(...lit.map((channel, index) => Math.abs(channel - (rest[index] ?? 0))))
    expect(step).toBeGreaterThanOrEqual(8)
  })
  it('macOS: the palette is one sheet of glass with a field larger than its rows', async () => {
    const { part, popup } = await palette('macos', mode)
    const wrapper = part('.a63-Command-input-wrapper')
    const clear = [
      fill(part('.a63-Command-panel')),
      getComputedStyle(wrapper, '::before').backgroundColor,
    ]
    for (const color of clear) {
      expect(painted('#fff', color)).toEqual([255, 255, 255])
    }
    // What is behind shows through, blurred.
    expect(painted('#f00', fill(popup))).not.toEqual(painted('#00f', fill(popup)))
    expect(getComputedStyle(popup).backdropFilter).toContain('blur')

    const size = (slot: string) => Number.parseFloat(getComputedStyle(part(slot)).fontSize)
    expect(size('.a63-Command-input')).toBeGreaterThan(size('.a63-Command-item') * 1.5)
    const start = (element: Element) => element.getBoundingClientRect().left
    const row = part('.a63-Command-item')
    for (const density of ['compact', 'comfortable']) {
      root.dataset.a63Density = density
      const inset = start(row) + Number.parseFloat(getComputedStyle(row).paddingLeft)
      expect(start(part('.a63-Command-input-icon')), density).toBeCloseTo(inset, 0)
    }
  })

  it('macOS: the field leads a glass Card as it leads the palette', async () => {
    const { part, popup } = await palette('macos', mode)
    const { container } = render(
      <Card padding="none" variant="glass">
        <CommandSearchField label="Search apps" />
      </Card>
    )
    // Inside the panel, so a parent that clips the results while they open keeps the line.
    expect(getComputedStyle(part('.a63-Command-panel')).boxShadow).toMatch(/ inset$/)
    const card = container.querySelector('.a63-Card')
    const field = container.querySelector('.a63-Command-input')
    if (!card || !field) {
      throw new Error('No card or field')
    }
    const look = (element: Element, names: (keyof CSSStyleDeclaration)[]) =>
      names.map(name => getComputedStyle(element)[name])
    const glass = ['backgroundColor', 'backdropFilter', 'borderRadius', 'boxShadow'] as const
    expect(look(card, [...glass])).toEqual(look(popup, [...glass]))
    expect(field.parentElement?.offsetHeight).toBe(part('.a63-Command-input-wrapper').offsetHeight)
    expect(look(field, ['fontSize'])).toEqual(look(part('.a63-Command-input'), ['fontSize']))
  })
})
