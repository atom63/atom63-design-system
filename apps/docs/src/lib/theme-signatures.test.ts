import { themeIds } from '@atom63/ui-foundation'
import { describe, expect, it } from 'vitest'

import { themeSignatures, themeSignaturesMarkdown } from './theme-signatures'

describe('theme signatures', () => {
  it('describes every theme, its defining levers first', () => {
    const signatures = themeSignatures()
    expect(signatures.map(theme => theme.id)).toEqual([...themeIds])
    for (const theme of signatures) {
      const defining = theme.levers.filter(lever => lever.defining)
      expect(defining.length, theme.id).toBeGreaterThan(0)
      expect(theme.levers.slice(0, defining.length), theme.id).toEqual(defining)
      for (const lever of theme.levers) {
        expect(lever.description, `${theme.id} ${lever.lever}`).not.toBe('')
        expect(lever.tokens, `${theme.id} ${lever.lever}`).toBeGreaterThan(0)
      }
    }
  })

  it('spells them out for the Markdown twin', () => {
    const markdown = themeSignaturesMarkdown()
    expect(markdown).toContain('### Aqua (`aqua`)')
    expect(markdown).toMatch(/- \*\*Edges\*\* \(signature\): Every edge is a bevel/)
  })
})
