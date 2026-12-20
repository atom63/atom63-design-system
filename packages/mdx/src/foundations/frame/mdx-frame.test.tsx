import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MdxFrame, MdxFrameFooter, MdxFrameHeader, MdxFramePanel } from './framed-block'

describe('MdxFrame', () => {
  it('renders the header and the footer with their hooks', () => {
    const { container } = render(
      <MdxFrame>
        <MdxFrameHeader>Header</MdxFrameHeader>
        <MdxFramePanel>Body</MdxFramePanel>
        <MdxFrameFooter>Footer</MdxFrameFooter>
      </MdxFrame>
    )
    const tray = container.querySelector('.mdx-frame')
    expect(tray?.querySelector('.mdx-frame-header')?.textContent).toBe('Header')
    expect(tray?.querySelector('.mdx-frame-footer')?.textContent).toBe('Footer')
  })
})
