// What a Frame panel paints, measured in Chromium: jsdom has no cascade over the themes.
import '@atom63/styles'
import '@atom63/styles/themes/aqua'
import '@atom63/styles/themes/retro'
import '@atom63/styles/themes/terminal'
import '../../styles/index.css'

import { themes } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'

import { UIProvider } from '../../.'
import { Frame, FramePanel } from './index'

describe.each(themes)('in %s', theme => {
  it('a flat panel paints nothing over its tray', () => {
    const { getByText } = render(
      <UIProvider theme={theme}>
        <Frame>
          <FramePanel surface="none">Flat</FramePanel>
        </Frame>
      </UIProvider>
    )
    const style = getComputedStyle(getByText('Flat'))
    expect(style.backgroundImage).toBe('none')
    expect(style.backdropFilter).toBe('none')
    expect(style.boxShadow).toBe('none')
  })

  it.each(['subtle', 'strong'] as const)('a %s border never rings a muted tray', border => {
    const { getByTestId } = render(
      <UIProvider theme={theme}>
        <Frame data-testid="off" />
        <Frame border={border} data-testid="muted" />
        <Frame border={border} data-testid="card" tray="card" />
      </UIProvider>
    )
    const ring = (id: string) => getComputedStyle(getByTestId(id)).borderTopColor
    expect(ring('muted')).toBe(ring('off'))
    expect(ring('card')).not.toBe(ring('off'))
  })
})
