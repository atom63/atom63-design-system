import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { AgentRegion, type AgentRegionProps } from './agent-region'

function region(props: AgentRegionProps) {
  return (
    <AgentRegion {...props}>
      <button type="button">Visibility</button>
    </AgentRegion>
  )
}

describe('AgentRegion', () => {
  it('hides the marker from assistive technology', () => {
    const { container, rerender } = render(region({}))
    const marker = () => container.querySelector('[data-slot="agent-region-marker"]')
    expect(marker()).toBeNull()
    rerender(region({ target: screen.getByRole('button') }))
    expect(marker()).toHaveAttribute('aria-hidden', 'true')
    expect(marker()).toHaveTextContent('Assistant')
    expect(container.firstChild).toHaveAttribute('data-state', 'working')
  })

  it('takes other words, or none', () => {
    const { container, rerender } = render(region({}))
    const target = screen.getByRole('button')
    rerender(region({ label: 'Editing', target }))
    expect(screen.getByText('Editing')).toBeInTheDocument()
    rerender(region({ label: null, target }))
    expect(container.querySelector('[data-slot="agent-region-label"]')).toBeNull()
  })

  it('ignores the events a script sends', () => {
    const onTakeOver = vi.fn()
    render(region({ onTakeOver }))
    fireEvent.pointerDown(screen.getByRole('button'))
    fireEvent.keyDown(screen.getByRole('button'), { key: 'a' })
    expect(onTakeOver).not.toHaveBeenCalled()
  })
})
