import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { componentCatalogItems } from '../lib/component-catalog'
import { componentAxisGuidanceHeading } from '../lib/component-docs'
import { ComponentGuidanceSection, ComponentUsage } from './component-guidance'
import { ComponentPreview } from './component-reference-page'
import { demoLoaders } from './figures/figure-data'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

class NoopObserver {
  disconnect() {}
  observe() {}
  unobserve() {}
}

globalThis.ResizeObserver ??= NoopObserver as unknown as typeof ResizeObserver
globalThis.IntersectionObserver ??= NoopObserver as unknown as typeof IntersectionObserver

if (typeof Element.prototype.getAnimations !== 'function') {
  Element.prototype.getAnimations = () => []
}

if (typeof window.matchMedia !== 'function') {
  window.matchMedia = ((query: string) => ({
    addEventListener: () => {},
    addListener: () => {},
    dispatchEvent: () => false,
    matches: false,
    media: query,
    onchange: null,
    removeEventListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia
}

async function waitForPreview(container: HTMLElement) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (!container.querySelector('[aria-label="Loading preview"]')) {
      return
    }
    await act(async () => {
      await new Promise(resolve => window.setTimeout(resolve, 10))
    })
  }
  throw new Error('Preview did not finish loading')
}

describe('generated component references', () => {
  it('renders every demo without falling back to an error state', async () => {
    for (const item of componentCatalogItems.filter(({ slug }) => demoLoaders(slug))) {
      const container = document.createElement('div')
      document.body.append(container)
      const root = createRoot(container)

      await act(async () => {
        root.render(<ComponentPreview slug={item.slug} />)
      })
      await waitForPreview(container)

      expect(container.textContent, `${item.slug} preview`).not.toMatch(
        /preview could not be rendered/i
      )
      expect(container.querySelector('.doc-example'), `${item.slug} example shell`).not.toBeNull()
      expect(
        container.querySelector('[data-component-preview-stage]'),
        `${item.slug} scroll-safe stage`
      ).not.toBeNull()
      expect(
        container.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
        `${item.slug} preview tab`
      ).toBe('Preview')
      expect(container.textContent, `${item.slug} source tab`).toContain('Code')

      await act(async () => {
        root.unmount()
      })
      container.remove()
    }
  }, 120_000)
})

describe('component guidance from the catalog', () => {
  async function render(node: ReactNode) {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    await act(async () => {
      root.render(node)
    })
    return {
      container,
      async cleanup() {
        await act(async () => {
          root.unmount()
        })
        container.remove()
      },
    }
  }

  it('renders one row per variant, size and state', async () => {
    const button = componentCatalogItems.find(item => item.slug === 'button')
    const guidance = button?.axisGuidance
    const { container, cleanup } = await render(<ComponentGuidanceSection slug="button" />)

    const rows = [...container.querySelectorAll('tbody tr')].map(row =>
      [...row.querySelectorAll('td')].map(cell => cell.textContent)
    )
    const expected = (['variant', 'size', 'state'] as const).flatMap(axis =>
      Object.entries(guidance?.[axis] ?? {}).map(([value, text]) => [
        `${axis[0]?.toUpperCase()}${axis.slice(1)}`,
        value,
        text,
      ])
    )
    expect(expected.length).toBeGreaterThan(0)
    expect(rows).toEqual(expected)
    expect(rows[0]).toEqual([
      'Variant',
      'primary',
      "The one primary action per view, when the product's main action is in its brand colour.",
    ])
    const heading = container.querySelector('h2')
    expect(heading?.id).toBe('variants-sizes-and-states')
    expect(heading?.textContent).toBe(componentAxisGuidanceHeading)
    await cleanup()
  })

  it('renders nothing for a component without axis guidance', async () => {
    const { container, cleanup } = await render(<ComponentGuidanceSection slug="kbd" />)
    expect(container.innerHTML).toBe('')
    await cleanup()
  })

  it('says when to use a component, and links what to use where it does not fit', async () => {
    const button = componentCatalogItems.find(item => item.slug === 'button')
    const { container, cleanup } = await render(<ComponentUsage slug="button" />)
    expect(container.querySelector('p')?.textContent).toBe(button?.usage)
    const rows = [...container.querySelectorAll('tbody tr')].map(row => ({
      case: row.querySelector('td')?.textContent,
      href: row.querySelector('a')?.getAttribute('href'),
    }))
    expect(rows).toContainEqual({ case: 'Copying text', href: '/components/copy-button' })
    expect(rows).toHaveLength(button?.whenNot.length ?? 0)
    await cleanup()
  })
})
