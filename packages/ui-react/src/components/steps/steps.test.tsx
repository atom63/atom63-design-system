import { stepsContract } from '@atom63/ui-foundation'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { UIProvider } from '../../provider'
import { Steps, type StepsItem } from './steps'

const steps: StepsItem[] = [
  { label: 'Topic', state: 'done' },
  { label: 'Style', state: 'current' },
  { label: 'Publish', state: 'todo' },
]

describe('Steps', () => {
  it('renders an ordered list with the contract defaults', () => {
    render(<Steps steps={steps} />)
    const list = screen.getByRole('list', { name: 'Step 2 of 3' })
    expect(list).toHaveAttribute('data-variant', stepsContract.defaultVariant)
    expect(list).toHaveAttribute('data-tone', stepsContract.defaultTone)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('marks the current step and names done steps for screen readers', () => {
    render(<Steps steps={steps} />)
    const [done, current, todo] = screen.getAllByRole('listitem')
    expect(current).toHaveAttribute('aria-current', 'step')
    expect(done).not.toHaveAttribute('aria-current')
    expect(done).toHaveTextContent('Topic, done')
    expect(todo).toHaveTextContent('Publish')
    expect(todo).toHaveAttribute('data-state', 'todo')
  })

  it('numbers the labelled markers and checks the done ones', () => {
    const { container } = render(
      <Steps doneIcon={<span data-testid="done-icon" />} steps={steps} variant="labelled" />
    )
    const markers = container.querySelectorAll('[data-slot="steps-marker"]')
    expect(markers).toHaveLength(3)
    expect(screen.getByTestId('done-icon')).toBeInTheDocument()
    expect(markers[1]).toHaveTextContent('2')
    expect(container.querySelector('[data-slot="steps-segment"]')).toBeNull()
  })

  it('takes its words from UIProvider labels, and an aria-label wins', () => {
    const { rerender } = render(
      <UIProvider labels={{ stepDone: '已完成', stepOf: (i, n) => `${n} 步里第 ${i + 1} 步` }}>
        <Steps steps={steps} />
      </UIProvider>
    )
    expect(screen.getByRole('list', { name: '3 步里第 2 步' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Topic, 已完成')
    rerender(<Steps aria-label="Campaign progress" steps={steps} />)
    expect(screen.getByRole('list', { name: 'Campaign progress' })).toBeInTheDocument()
  })

  it('counts the last done step when no step is current', () => {
    render(
      <Steps
        steps={[
          { label: 'A', state: 'done' },
          { label: 'B', state: 'done' },
        ]}
      />
    )
    expect(screen.getByRole('list', { name: 'Step 2 of 2' })).toBeInTheDocument()
  })
})
