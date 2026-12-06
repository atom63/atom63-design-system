import { afterEach, describe, expect, it } from 'vitest'
import { root } from '../test/apply-styles'

/*
 * The hit target a control gets is the larger of its rendered height and the
 * contract's interaction floor (the tokens keep the two apart on purpose, so a
 * 28px web button is not raised). For every component size in the contracts,
 * at every density, checks that it meets the minimum: 24px with a pointer
 * (WCAG 2.5.8) and 44px with touch. scripts/design-system/lib/component-contracts.test.mjs
 * checks that the floors in the contracts match the tokens.
 */

interface Contract {
  intent?: {
    platforms?: { web?: { minHitTarget?: { pointer: number; touch: number } } }
    sizes?: Record<string, { platforms: { web?: { visualHeight: string } } }>
  }
}

const contracts = import.meta.glob<Contract>('../../../ui-foundation/contracts/components/*.json', {
  eager: true,
  import: 'default',
})
const minimum = { pointer: 24, touch: 44 }
const densities = ['comfortable', 'compact']

afterEach(() => root().removeAttribute('data-a63-density'))

/** The px `var(token)` renders at as a height. */
function height(token: string): number {
  const probe = document.createElement('div')
  probe.style.height = `var(${token})`
  document.body.appendChild(probe)
  const value = parseFloat(getComputedStyle(probe).height)
  probe.remove()
  return value
}

describe('hit targets', () => {
  it('meet the minimum at every size, density and input', () => {
    let checked = 0
    for (const [file, contract] of Object.entries(contracts)) {
      const floor = contract.intent?.platforms?.web?.minHitTarget
      for (const [size, { platforms }] of Object.entries(contract.intent?.sizes ?? {})) {
        const visualHeight = platforms.web?.visualHeight
        if (!visualHeight || !floor) continue
        for (const density of densities) {
          root().setAttribute('data-a63-density', density)
          const rendered = height(visualHeight)
          expect(rendered, `${file} ${size} ${density}: ${visualHeight}`).toBeGreaterThan(0)
          for (const [input, required] of Object.entries(minimum)) {
            const target = Math.max(rendered, floor[input as keyof typeof minimum])
            expect(target, `${file} ${size} ${density} ${input}`).toBeGreaterThanOrEqual(required)
            checked++
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(0)
  })
})
