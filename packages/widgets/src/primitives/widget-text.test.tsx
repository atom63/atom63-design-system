import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { widgetTypeClass } from '../layout'
import { declarations } from '../test/css'
import { WidgetCard } from './widget-card'
import { WidgetText } from './widget-text'

function text(container: HTMLElement): HTMLElement {
  const element = container.querySelector<HTMLElement>('[data-slot="widget-text"]')
  if (!element) throw new Error('no widget text')
  return element
}

describe('WidgetText', () => {
  it('renders a span sized on the type ramp', () => {
    const { container } = render(
      <WidgetText size="small" variant="display">
        12:30
      </WidgetText>
    )
    const element = text(container)
    expect(element.tagName).toBe('SPAN')
    expect(element).toHaveClass('a63-WidgetText')
    expect(element.getAttribute('data-variant')).toBe('display')
    expect(element).toHaveClass(...widgetTypeClass('display', 'small').split(' '))
    expect(element.getAttribute('style')).toBeNull()
  })

  it('takes its size from the enclosing card', () => {
    const { container } = render(
      <WidgetCard size="large">
        <WidgetText variant="label">Now</WidgetText>
      </WidgetCard>
    )
    expect(text(container)).toHaveClass('a63-WidgetType-label', 'a63-WidgetType-large')
  })

  it('rests muted text in the secondary text color', () => {
    const { container } = render(
      <WidgetText tone="muted" variant="label">
        Lisbon
      </WidgetText>
    )
    expect(text(container).getAttribute('data-tone')).toBe('muted')
    expect(declarations(".a63-WidgetText[data-tone='muted']").color).toBe(
      'var(--a63-text-secondary)'
    )
    expect(declarations('.a63-WidgetText').margin).toBe('0')
  })

  it('reads the deprecated default tone as neutral', () => {
    const { container } = render(
      <WidgetText tone="default" variant="label">
        Lisbon
      </WidgetText>
    )
    expect(text(container).getAttribute('data-tone')).toBe('neutral')
  })

  it('renders the element passed as render, keeping its props', async () => {
    const { container } = render(
      // eslint-disable-next-line jsx-a11y/anchor-has-content -- WidgetText passes its children in.
      <WidgetText render={<a className="custom" href="/writing/hello" />} variant="headline">
        Hello
      </WidgetText>
    )
    const element = text(container)
    expect(element.tagName).toBe('A')
    expect(element.getAttribute('href')).toBe('/writing/hello')
    expect(element).toHaveClass('a63-WidgetText', 'custom')
    expect(element.textContent).toBe('Hello')
    expect(element).toHaveClass('a63-WidgetType-headline')
    expect(await axe(container)).toHaveNoViolations()
  })
})
