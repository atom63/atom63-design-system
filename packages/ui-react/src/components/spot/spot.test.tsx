import { spotContract } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Spot } from './spot'

describe('Spot', () => {
  it('draws four hidden shapes with the contract defaults', () => {
    const { container } = render(<Spot />)
    const root = container.querySelector('[data-slot="spot"]')
    expect(root).toHaveAttribute('data-composition', spotContract.defaultComposition)
    expect(root).toHaveAttribute('data-aspect', spotContract.defaultAspect)
    expect(root).toHaveAttribute('data-plate', spotContract.defaultPlate)
    const shapes = container.querySelectorAll('[data-slot="spot-shape"]')
    expect(shapes).toHaveLength(4)
    expect(shapes[0]?.parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('[data-slot="spot-mark"]')).toBeNull()
  })

  it('maps the hues onto the shapes, repeating the first when fewer are given', () => {
    const { container } = render(<Spot hues={['green']} />)
    const hues = [...container.querySelectorAll('[data-slot="spot-shape"]')].map(shape =>
      shape.getAttribute('data-hue')
    )
    expect(hues).toEqual(['green', 'green', 'green', 'green'])
    const { container: three } = render(<Spot hues={['red', 'blue', 'lime']} />)
    expect(
      [...three.querySelectorAll('[data-slot="spot-shape"]')].map(shape =>
        shape.getAttribute('data-hue')
      )
    ).toEqual(['red', 'blue', 'lime', 'lime'])
  })

  it('renders children as a centred mark', () => {
    const { getByText } = render(
      <Spot aspect="wide" composition="stack">
        <span>R</span>
      </Spot>
    )
    expect(getByText('R').parentElement).toHaveAttribute('data-slot', 'spot-mark')
  })
})
