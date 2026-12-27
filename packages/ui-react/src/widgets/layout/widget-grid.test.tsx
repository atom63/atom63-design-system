import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { declarations } from '../../../test/widget-css'
import { WidgetGrid, WidgetSizeProvider, useWidgetSize } from './widget-grid'

describe('WidgetGrid', () => {
  it('publishes the track count and gutter to its tiles', () => {
    render(
      <WidgetGrid data-testid="grid">
        <div />
      </WidgetGrid>
    )
    const tracks = screen.getByTestId('grid').firstElementChild as HTMLElement
    expect(tracks).toHaveClass('a63-WidgetGrid-tracks')
    // The defaults come from the stylesheet, so a tile reads them through the cascade.
    expect(tracks.getAttribute('style')).toBeNull()
    expect(declarations('.a63-WidgetGrid-tracks')).toMatchObject({
      '--widget-cols': '2',
      '--widget-gap': '12px',
      gap: 'var(--widget-gap)',
    })
  })

  it('honours explicit columns and gap', () => {
    render(
      <WidgetGrid columns={3} gap={8} data-testid="grid">
        <div />
      </WidgetGrid>
    )
    const tracks = screen.getByTestId('grid').firstElementChild as HTMLElement
    expect(tracks.style.getPropertyValue('--widget-cols')).toBe('3')
    expect(tracks.style.getPropertyValue('--widget-gap')).toBe('8px')
  })

  it('uses explicit tracks so a span can never exceed the column count', () => {
    expect(declarations('.a63-WidgetGrid-tracks')['grid-template-columns']).toBe(
      'repeat(var(--widget-cols), minmax(0, 1fr))'
    )
  })

  it('wraps the grid in a container so grid-auto-rows can resolve cqi', () => {
    render(
      <WidgetGrid data-testid="grid">
        <div />
      </WidgetGrid>
    )
    expect(screen.getByTestId('grid')).toHaveClass('a63-WidgetGrid')
    expect(declarations('.a63-WidgetGrid')['container-type']).toBe('inline-size')
    expect(
      declarations('.a63-WidgetGrid-tracks')
        ['grid-auto-rows']?.replace(/\(\s+/g, '(')
        .replace(/\s+\)/g, ')')
    ).toBe('calc((100cqi - (var(--widget-cols) - 1) * var(--widget-gap)) / var(--widget-cols))')
  })

  it('forwards ref to the grid element', () => {
    const ref = { current: null as HTMLDivElement | null }
    render(
      <WidgetGrid ref={ref}>
        <div />
      </WidgetGrid>
    )
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
  })
})

describe('useWidgetSize', () => {
  function Probe() {
    return <span>{useWidgetSize()}</span>
  }

  it('reports the provided size', () => {
    render(
      <WidgetSizeProvider size="medium">
        <Probe />
      </WidgetSizeProvider>
    )
    expect(screen.getByText('medium')).toBeInTheDocument()
  })

  it('defaults to small outside a provider', () => {
    render(<Probe />)
    expect(screen.getByText('small')).toBeInTheDocument()
  })
})
