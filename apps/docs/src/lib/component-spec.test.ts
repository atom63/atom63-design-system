import { describe, expect, it } from 'vitest'

import { componentCatalogItems } from './component-catalog'
import { componentSpecMarkdown, formatSpecValue } from './component-spec'
import {
  componentSpecSlugs,
  getComponentSpecDoc,
  getComponentSpecSource,
} from './component-spec-sources'

describe('component design spec', () => {
  it('has a spec for every catalog component', () => {
    const specs = new Set(componentSpecSlugs())
    const missing = componentCatalogItems.map(item => item.slug).filter(slug => !specs.has(slug))
    expect(missing).toEqual([])
  })

  it('lists states in precedence order and names how each is drawn', () => {
    const button = getComponentSpecDoc('button')
    expect(button).not.toBeNull()
    expect(button?.states[0]?.name).toBe('loading')
    for (const state of button?.states ?? []) {
      expect(['Resting look', 'Recipe', 'Structure']).toContain(state.drawn)
    }
  })

  it('resolves every behavior outcome it names', () => {
    for (const slug of componentSpecSlugs()) {
      const doc = getComponentSpecDoc(slug)
      for (const behavior of doc?.behavior ?? []) {
        for (const outcome of behavior.outcomes) {
          expect(outcome.description, `${slug}: ${outcome.name}`).not.toBe('')
        }
      }
    }
  })

  it('writes the same spec as Markdown for the page twin', () => {
    const source = getComponentSpecSource('button')
    expect(source).toBeDefined()
    const markdown = source ? componentSpecMarkdown(source) : ''
    expect(markdown).toMatch(/^## Design spec\n/)
    expect(markdown).toContain('### Anatomy')
    expect(markdown).toContain('| `loading` |')
  })

  it('prints spec values the way CSS reads them', () => {
    expect(formatSpecValue({ ref: 'duration.fast' })).toBe('var(--duration-fast)')
    expect(formatSpecValue({ var: '--a63-ease-standard' })).toBe('var(--a63-ease-standard)')
    expect(formatSpecValue({ dim: [200, 'ms'] })).toBe('200ms')
    expect(formatSpecValue({ keyword: 'linear' })).toBe('linear')
    expect(formatSpecValue(undefined)).toBe('—')
  })
})
