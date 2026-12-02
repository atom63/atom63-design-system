import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { TokenInspector } from './token-inspector'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

/** Waits, under load too, until the panel shows what the test expects. */
async function waitFor(check: () => boolean, label: string) {
  for (let attempt = 0; attempt < 250; attempt += 1) {
    if (check()) return
    await act(async () => {
      await new Promise(resolve => window.setTimeout(resolve, 20))
    })
  }
  throw new Error(`Timed out waiting for ${label}`)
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
    expect(panel?.hasAttribute('data-open')).toBe(true)
    await waitFor(() => /Hover, tap or focus a part/.test(panel?.textContent ?? ''), 'the tokens')

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-slot="button"]')?.focus()
    })
    await waitFor(
      () => !/Hover, tap or focus a part/.test(panel?.textContent ?? ''),
      'the inspection'
    )
    expect(panel?.textContent).toContain('button')

    await act(async () => {
      root.unmount()
    })
    container.remove()
  })
})
