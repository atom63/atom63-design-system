import { describe, expect, it } from 'vitest'

import {
  accessibilityNoteSlugs,
  componentAccessibilityMarkdown,
  getComponentAccessibilityDoc,
} from './component-accessibility'
import { componentCatalogItems } from './component-catalog'
import { getComponentContractDoc } from './component-contract'

describe('component accessibility docs', () => {
  it('keeps hand-written notes only for catalog components with no pattern contract', () => {
    const slugs = new Set(componentCatalogItems.map(item => item.slug))
    for (const slug of accessibilityNoteSlugs) {
      expect(slugs.has(slug), slug).toBe(true)
      expect(getComponentContractDoc(slug)?.accessibility, slug).toBeUndefined()
    }
  })

  it('reads the keyboard map of a bound component from its pattern', () => {
    const sheet = getComponentAccessibilityDoc('sheet')
    expect(sheet?.pattern?.name).toMatch(/dialog/i)
    expect(sheet?.keyboard.map(row => row.key)).toContain('Escape')
  })

  it('filters pattern rows by the options the component picks', () => {
    const tabs = getComponentAccessibilityDoc('tabs')
    const results = tabs?.keyboard.map(row => row.result) ?? []
    // Tabs picks automatic activation, so the manual-activation rows are left out.
    expect(results.some(result => result.startsWith('With automatic activation'))).toBe(true)
    expect(results.some(result => result.startsWith('With manual activation'))).toBe(false)
  })

  it('writes the same section into the Markdown twin', () => {
    expect(componentAccessibilityMarkdown('tooltip')).toContain('## Keyboard and screen readers')
    expect(componentAccessibilityMarkdown('button')).toBe('')
  })
})
