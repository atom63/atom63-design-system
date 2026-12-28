// An icon button is as wide as it is tall, and so is a toolbar's plate that holds one, measured in a browser.
import '@atom63/styles'
import '@atom63/styles/themes/aqua'
import '@atom63/styles/themes/macos'
import '@atom63/styles/themes/retro'
import '@atom63/styles/themes/terminal'
import '../styles/index.css'
import '../desktop/styles.css'

import { themes } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'

import { Button } from '../components/button'
import { Toolbar, ToolbarButton, ToolbarGroup } from '../components/toolbar'
import { Window, WindowTitleBar } from '../desktop'
import { UIProvider } from '../.'

const sizes = ['icon-xs', 'icon-sm', 'icon', 'icon-lg', 'icon-xl'] as const
const densities = ['compact', 'normal', 'comfortable'] as const
const typeScales = ['compact', 'normal', 'comfortable', 'large'] as const

function expectSquare(element: Element) {
  const { height, width } = element.getBoundingClientRect()
  expect(height).toBeGreaterThan(0)
  expect(width).toBeCloseTo(height, 1)
}

describe.each(themes)('in %s', theme => {
  describe.each(densities)('at %s density', density => {
    describe.each(typeScales)('in %s type', typeScale => {
      it.each(sizes)('a Button of size %s is square', size => {
        const { getByRole } = render(
          <UIProvider theme={theme}>
            <div data-a63-density={density} data-a63-type-scale={typeScale}>
              <Button aria-label="Info" size={size}>
                <svg />
              </Button>
            </div>
          </UIProvider>
        )
        expectSquare(getByRole('button'))
      })
    })
  })
})

it('a Button keeps its square beside a title that fills the row', () => {
  const { getByRole } = render(
    <UIProvider>
      <div style={{ display: 'flex', width: 80 }}>
        <span style={{ flex: 'none', width: 100 }}>Photos from the trip</span>
        <Button aria-label="More" size="icon">
          <svg />
        </Button>
      </div>
    </UIProvider>
  )
  expectSquare(getByRole('button'))
})

describe.each(densities)('a macOS toolbar at %s density', density => {
  it.each(typeScales)('draws one tool on a circle in %s type', typeScale => {
    for (const size of ['icon-sm', 'icon'] as const) {
      const { getByRole, unmount } = render(
        <UIProvider os="macos" theme="macos">
          <div data-a63-density={density} data-a63-type-scale={typeScale}>
            <Window>
              <WindowTitleBar title="Files" variant="toolbar">
                <Toolbar aria-label="Files">
                  <ToolbarGroup aria-label="Sidebar">
                    <ToolbarButton aria-label="Hide sidebar" size={size}>
                      <svg />
                    </ToolbarButton>
                  </ToolbarGroup>
                </Toolbar>
              </WindowTitleBar>
            </Window>
          </div>
        </UIProvider>
      )
      expectSquare(getByRole('group', { name: 'Sidebar' }))
      expectSquare(getByRole('button', { name: 'Hide sidebar' }))
      unmount()
    }
  })
})
