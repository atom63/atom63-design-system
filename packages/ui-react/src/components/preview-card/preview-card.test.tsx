import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { PreviewCard, PreviewCardPopup, PreviewCardTrigger } from './preview-card'

describe('PreviewCard', () => {
  it('renders the trigger, and the popup content when open', () => {
    render(
      <PreviewCard open>
        <PreviewCardTrigger>@atom63</PreviewCardTrigger>
        <PreviewCardPopup>Preview content</PreviewCardPopup>
      </PreviewCard>
    )
    const trigger = screen.getByText('@atom63')
    expect(trigger).toHaveClass('a63-PreviewCard-trigger')
    expect(trigger).toHaveAttribute('data-slot', 'preview-card-trigger')
    const content = document.querySelector('[data-slot="preview-card-content"]')
    expect(content).not.toBeNull()
    expect(content).toHaveClass('a63-PreviewCard-popup')
    expect(document.querySelector('[data-slot="preview-card-portal"]')).not.toBeNull()
  })

  it('opens on pointer hover and on keyboard focus, and Escape closes it', async () => {
    const user = userEvent.setup()
    render(
      <PreviewCard>
        <PreviewCardTrigger delay={0} closeDelay={0} href="#profile">
          @atom63
        </PreviewCardTrigger>
        <PreviewCardPopup>Preview content</PreviewCardPopup>
      </PreviewCard>
    )
    const content = () => document.querySelector('[data-slot="preview-card-content"]')

    await user.hover(screen.getByText('@atom63'))
    await waitFor(() => expect(content()).not.toBeNull())
    await user.unhover(screen.getByText('@atom63'))
    await waitFor(() => expect(content()).toBeNull())

    await user.tab()
    expect(screen.getByText('@atom63')).toHaveFocus()
    await waitFor(() => expect(content()).not.toBeNull())
    await user.keyboard('{Escape}')
    await waitFor(() => expect(content()).toBeNull())
  })
})
