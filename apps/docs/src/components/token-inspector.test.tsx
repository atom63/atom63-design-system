import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { TokenInspector } from './token-inspector'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

async function settle() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await act(async () => {
      await new Promise(resolve => window.setTimeout(resolve, 20))
    })
  }
}

describe('TokenInspector', () => {
  it('opens its panel with the switch and inspects the part that takes focus', async () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)

    await act(async () => {
      root.render(
        <TokenInspector slug="button">
          <div className="doc-example-preview">
            <div>
              <button data-slot="button" type="button">
                Save
              </button>
            </div>
          </div>
        </TokenInspector>
      )
    })

    const panel = container.querySelector('.token-inspector-panel')
    expect(panel?.hasAttribute('data-open')).toBe(false)

    const toggle = container.querySelector<HTMLElement>('[role="switch"]')
    expect(toggle?.getAttribute('aria-controls')).toBe(panel?.id)
    await act(async () => {
      toggle?.click()
    })
    await settle()
    expect(panel?.hasAttribute('data-open')).toBe(true)
    expect(panel?.textContent).toMatch(/Hover, tap or focus a part/)

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-slot="button"]')?.focus()
    })
    await settle()
    expect(panel?.textContent).toContain('button')
    expect(panel?.textContent).not.toMatch(/Hover, tap or focus a part/)

    await act(async () => {
      root.unmount()
    })
    container.remove()
  })
})
