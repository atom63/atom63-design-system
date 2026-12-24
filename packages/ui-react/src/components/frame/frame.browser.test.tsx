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
})
