import { describe, expect, it } from 'vitest'
import { componentCatalogItems, componentDocSlug } from '../../lib/component-catalog'
import { isAuthoredPageSlug } from '../../lib/doc-pages'
import { getComponentSpecDoc } from '../../lib/component-spec-sources'
import { stateTarget } from '../../lib/figure-selectors'
import { demoLoaders, loadFigures } from './figure-data'

/*
 * Every component page has a demo and draws every part and state of the spec, or says which one a
 * still can't show. The browser check (visual/component-figures.visual.ts) then opens each page
 * and finds a part with no element and a state no element is in.
 */
describe.each(componentCatalogItems.map(item => item.slug))(
  '%s',
  slug => {
    const spec = getComponentSpecDoc(slug)

    // An authored page brings examples of its own.
    it.skipIf(isAuthoredPageSlug(componentDocSlug(slug)))('has a demo', () => {
      expect(demoLoaders(slug), `add src/demos/${slug}.tsx`).not.toBeNull()
    })

    it('draws, or says it cannot draw, every state and part of the spec', async () => {
      const loaded = await loadFigures(slug)
      if (!loaded || !spec) throw new Error(`add src/demos/${slug}.figures.tsx`)
      const { binding, figures } = loaded
      const states = spec.states.map(state => state.name)
      const undecided = spec.states
        .filter(state => figures.states?.[state.name] === undefined && !state.isBase)
        .filter(state => (stateTarget(binding, state.name)?.pseudo.length ?? 0) === 0)
        .map(state => state.name)
      expect(undecided, 'states with no sample (null when a still can not show one)').toEqual([])
      expect(
        Object.keys(figures.states ?? {}).filter(state => !states.includes(state)),
        'samples of states the spec does not have'
      ).toEqual([])
      const parts = spec.anatomy.map(part => part.name)
      expect(
        Object.keys(figures.parts ?? {}).filter(part => !parts.includes(part)),
        'parts the spec does not have'
      ).toEqual([])
    })
  },
  30_000
)
