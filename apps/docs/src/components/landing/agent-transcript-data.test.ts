import { describe, expect, it } from 'vitest'
import agentIndex from '../../../../../packages/cli/generated/agent-index.json'
import { TRANSCRIPT } from './agent-transcript-data'

type AgentIndex = {
  components: { slug: string }[]
  templates: { id: string; blocksUsed: string[] }[]
  tokens: { cssVar: string; tier: string; type: string }[]
}

const index = agentIndex as AgentIndex

describe('landing agent transcript', () => {
  it('names only templates, blocks and components the agent index has', () => {
    const templates = new Map(index.templates.map(template => [template.id, template]))
    const page = templates.get(TRANSCRIPT.build.page.id)
    expect(page).toBeDefined()
    expect(templates.has(TRANSCRIPT.build.block.id)).toBe(true)
    expect(page?.blocksUsed).toContain(TRANSCRIPT.build.block.id)

    const slugs = new Set(index.components.map(component => component.slug))
    for (const component of TRANSCRIPT.build.components) {
      expect(slugs.has(component), component).toBe(true)
    }
  })

  it('lists the files atom63 copy writes for the page', () => {
    const page = index.templates.find(template => template.id === TRANSCRIPT.build.page.id)
    const expected = [
      `pages/${TRANSCRIPT.build.page.id}/${TRANSCRIPT.build.page.id}.tsx`,
      ...(page?.blocksUsed ?? []).map(block => `blocks/${block}/${block}.tsx`),
    ]
    expect([...TRANSCRIPT.copy.files].sort()).toEqual(expected.sort())
  })

  it('reads a public token', () => {
    const token = index.tokens.find(entry => entry.cssVar === TRANSCRIPT.token.name)
    expect(token?.tier).toBe('public')
    expect(TRANSCRIPT.token.detail).toContain(token?.type ?? 'missing')
  })
})
