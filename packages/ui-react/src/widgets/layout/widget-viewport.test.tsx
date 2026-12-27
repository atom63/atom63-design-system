import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useWidgetSize } from './widget-grid'
import { WidgetViewport } from './widget-viewport'

describe('WidgetViewport', () => {
  it('publishes canonical footprint geometry and design units', () => {
    render(
      <WidgetViewport data-testid="viewport" size="medium">
        <div />
      </WidgetViewport>
    )

    const viewport = screen.getByTestId('viewport')
    expect(viewport).toHaveAttribute('data-widget-viewport-size', 'medium')
    expect(viewport.style.gridColumn).toBe('span 2')
    expect(viewport.style.gridRow).toBe('span 1')
    expect(viewport.style.getPropertyValue('--widget-span')).toBe('2')
    expect(viewport.style.getPropertyValue('--widget-raw-u')).toContain('var(--widget-cell)')
    expect(viewport.style.getPropertyValue('--widget-u')).toBe('var(--widget-raw-u)')
    expect(
      viewport.querySelector<HTMLElement>('[data-widget-presentation-canvas]')?.style.transform
    ).toBe('scale(var(--widget-presentation-scale))')
  })

  it('publishes the footprint to descendants', () => {
    function Probe() {
      return <span>{useWidgetSize()}</span>
    }

    render(
      <WidgetViewport size="large">
        <Probe />
      </WidgetViewport>
    )

    expect(screen.getByText('large')).toBeInTheDocument()
  })

  it('lets explicit host styles extend the canonical geometry', () => {
    render(
      <WidgetViewport data-testid="viewport" size="small" style={{ opacity: 0.5 }}>
        <div />
      </WidgetViewport>
    )

    expect(screen.getByTestId('viewport')).toHaveStyle({ opacity: '0.5' })
    expect(screen.getByTestId('viewport').style.gridColumn).toBe('span 1')
  })

  describe('presentation scale', () => {
    afterEach(() => {
      vi.unstubAllGlobals()
      vi.restoreAllMocks()
    })

    it('measures every viewport before writing any scale, through one observer', async () => {
      const observers: Array<{
        callback: ResizeObserverCallback
        targets: Element[]
      }> = []
      vi.stubGlobal(
        'ResizeObserver',
        class {
          targets: Element[] = []
          constructor(callback: ResizeObserverCallback) {
            observers.push({ callback, targets: this.targets })
          }
          observe(target: Element) {
            this.targets.push(target)
          }
          unobserve() {}
          disconnect() {}
        }
      )

      const calls: string[] = []
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => {
        calls.push('read')
        return { width: 256 } as DOMRect
      })
      const setProperty = CSSStyleDeclaration.prototype.setProperty
      vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty').mockImplementation(function (
        this: CSSStyleDeclaration,
        name,
        ...rest
      ) {
        if (name === '--widget-presentation-scale') calls.push('write')
        return setProperty.call(this, name, ...rest)
      })

      // The observer is shared at module level, so load a copy that has not
      // made one yet.
      vi.resetModules()
      const { WidgetViewport: Viewport } = await import('./widget-viewport')

      render(
        <>
          <Viewport size="small">
            <div />
          </Viewport>
          <Viewport size="small">
            <div />
          </Viewport>
          <Viewport size="small">
            <div />
          </Viewport>
        </>
      )

      // Nothing is measured during the commit (React's own writes are the
      // inline default); the observer's first callback measures, after layout
      // and before paint.
      expect(calls).not.toContain('read')
      calls.length = 0
      expect(observers).toHaveLength(1)

      const [observer] = observers
      observer.callback(
        observer.targets.map(target => ({ target }) as ResizeObserverEntry),
        {} as ResizeObserver
      )

      expect(calls).toEqual(['read', 'read', 'read', 'write', 'write', 'write'])
    })
  })
})
