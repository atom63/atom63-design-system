import { statContract } from '@atom63/ui-foundation'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Stat } from './stat'

describe('Stat', () => {
  it('renders the label as the term and the value as its definition', () => {
    const { container } = render(<Stat label="Revenue" value="$48,210" />)
    expect(container.querySelector('dl[data-slot="stat"]')).toBeInTheDocument()
    expect(screen.getByText('Revenue').tagName).toBe('DT')
    expect(screen.getByText('$48,210')).toHaveAttribute('data-slot', 'stat-value')
    expect(container.querySelector('[data-slot="stat-change"]')).toBeNull()
  })

  it('draws the change with its direction, the default tone and the comparison', () => {
    const { container } = render(
      <Stat
        change={{ direction: 'down', text: '−3.1%' }}
        comparison="vs last month"
        label="Churn"
        value="2.4%"
      />
    )
    const change = container.querySelector('[data-slot="stat-change"]')
    expect(change).toHaveAttribute('data-direction', 'down')
    expect(change).toHaveAttribute('data-tone', statContract.defaultTone)
    expect(change).toHaveTextContent('−3.1%vs last month')
    expect(change?.querySelector('svg')?.closest('[aria-hidden]')).not.toBeNull()
  })

  it('keeps the tone apart from the direction', () => {
    const { container } = render(
      <Stat change={{ direction: 'up', text: '+8%', tone: 'negative' }} label="Costs" value="$9k" />
    )
    const change = container.querySelector('[data-slot="stat-change"]')
    expect(change).toHaveAttribute('data-direction', 'up')
    expect(change).toHaveAttribute('data-tone', 'negative')
  })
})
