// The recipes need no Tailwind, so the icons must be centred on a page without its CSS reset. This page has none.
import '@atom63/styles'
import './index.css'
import '../desktop/styles.css'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Autocomplete, AutocompleteInput } from '../components/autocomplete'
import { Combobox, ComboboxInput } from '../components/combobox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../components/dropdown-menu'
import { Window, WindowTitleBar } from '../desktop/window/window'
import { UIProvider } from '../provider'

const noop = () => {}

/** How far an icon's middle is from the middle of the box it belongs in. */
function offCentre(box: Element | null) {
  const icon = box?.querySelector('svg')
  if (!box || !icon) throw new Error('no icon')
  const outer = box.getBoundingClientRect()
  const inner = icon.getBoundingClientRect()
  return Math.abs(inner.top + inner.height / 2 - (outer.top + outer.height / 2))
}

describe('without a CSS reset', () => {
  it.each(['macos', 'windows'] as const)('centres the signs of the window buttons, %s', os => {
    render(
      <UIProvider os={os}>
        <Window style={{ height: 200, width: 400 }}>
          <WindowTitleBar onClose={noop} onMinimize={noop} title="Files" />
        </Window>
      </UIProvider>
    )
    expect(offCentre(screen.getByRole('button', { name: 'Close' }))).toBeLessThan(0.6)
    expect(offCentre(screen.getByRole('button', { name: 'Minimize' }))).toBeLessThan(0.6)
  })

  it('centres the mark of a checked menu row', async () => {
    render(
      <UIProvider>
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>View</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuCheckboxItem checked>Sidebar</DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </UIProvider>
    )
    const row = await screen.findByRole('menuitemcheckbox')
    expect(offCentre(row.querySelector('.a63-Menu-item-indicator'))).toBeLessThan(0.6)
  })

  it.each(['combobox', 'autocomplete'])(
    'keeps the arrow’s box in a %s as tall as its icon',
    name => {
      render(
        <UIProvider>
          {name === 'combobox' ? (
            <Combobox items={['One']}>
              <ComboboxInput aria-label="Pick" showTrigger />
            </Combobox>
          ) : (
            <Autocomplete items={['One']}>
              <AutocompleteInput aria-label="Pick" showTrigger />
            </Autocomplete>
          )}
        </UIProvider>
      )
      const box = document.querySelector(`[data-slot="${name}-icon"]`)
      const icon = box?.querySelector('svg')
      expect(icon?.getBoundingClientRect().height).toBeGreaterThan(0)
      expect(box?.getBoundingClientRect().height).toBe(icon?.getBoundingClientRect().height)
    }
  )
})
