import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'

import { Atom63Logo } from '../atom63-logo'
import { AppLogo } from './app-logo'
import { SYMBOL_SMALL_SVG, SYMBOL_SVG } from './primitives'

describe('AppLogo', () => {
  it.each(['symbol', 'wordmark'] as const)('names the %s once', variant => {
    render(<AppLogo variant={variant} />)
    expect(screen.getByRole('img', { name: 'ATOM63' })).toBeInTheDocument()
  })

  it.each(['horizontal', 'vertical'] as const)(
    'names the %s lockup once and hides its parts',
    variant => {
      const { container } = render(<AppLogo variant={variant} />)
      expect(screen.getAllByRole('img')).toHaveLength(1)
      expect(screen.getByRole('img', { name: 'ATOM63' })).toBeInTheDocument()
      for (const svg of container.querySelectorAll('svg')) {
        expect(svg).toHaveAttribute('aria-hidden', 'true')
      }
    }
  )

  it('sets the horizontal wordmark at two fifths of the symbol, one fifth away', () => {
    const { container } = render(<AppLogo height={40} variant="horizontal" />)
    const [symbol, wordmark] = container.querySelectorAll('svg')
    expect(symbol).toHaveAttribute('height', '40')
    expect(wordmark).toHaveAttribute('height', '16')
    expect(Number(wordmark?.getAttribute('width'))).toBeCloseTo(114.78, 2)
    expect(screen.getByRole('img', { name: 'ATOM63' })).toHaveStyle({ gap: '8px' })
  })

  it('sets the vertical wordmark wider than the symbol, so it stays legible', () => {
    const { container } = render(<AppLogo height={50} variant="vertical" />)
    const [symbol, wordmark] = container.querySelectorAll('svg')
    expect(symbol).toHaveAttribute('width', '50')
    expect(wordmark).toHaveAttribute('height', '18')
    expect(Number(wordmark?.getAttribute('width'))).toBeCloseTo(129.13, 2)
    expect(screen.getByRole('img', { name: 'ATOM63' })).toHaveStyle({ gap: '12px' })
  })

  it.each([
    [24, SYMBOL_SMALL_SVG],
    [31, SYMBOL_SMALL_SVG],
    [32, SYMBOL_SVG],
  ])('at %ipx draws the symbol made for that size', (height, data) => {
    const { container } = render(<AppLogo height={height} variant="symbol" />)
    expect(container.querySelector('path')).toHaveAttribute('d', data.path)
  })

  it('keeps the holes of every drawing open', () => {
    const { container } = render(
      <div>
        <AppLogo height={24} variant="horizontal" />
        <AppLogo height={48} variant="vertical" />
      </div>
    )
    const paths = container.querySelectorAll('path')
    expect(paths).toHaveLength(4)
    for (const path of paths) expect(path).toHaveAttribute('fill-rule', 'evenodd')
  })

  it('paints the symbol with the primary action token when colored', () => {
    const { container } = render(<AppLogo colored variant="horizontal" />)
    const [symbol, wordmark] = container.querySelectorAll('svg')
    // Inline, as written: getComputedStyle resolves the unset token.
    expect(symbol?.style.color).toBe('var(--a63-action-primary)')
    expect(wordmark?.style.color).toBe('')
  })

  it('does not clip a drawing at a fractional size', () => {
    const { container } = render(<AppLogo height={32} variant="horizontal" />)
    for (const svg of container.querySelectorAll('svg')) {
      expect(svg.style.overflow).toBe('visible')
    }
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <AppLogo variant="horizontal" />
        <AppLogo variant="symbol" />
        <Atom63Logo />
      </div>
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Atom63Logo', () => {
  it('keeps its aspect ratio and takes a custom name', () => {
    render(<Atom63Logo height={48} title="Home" />)
    const logo = screen.getByRole('img', { name: 'Home' })
    expect(logo).toHaveAttribute('width', '40')
  })
})
