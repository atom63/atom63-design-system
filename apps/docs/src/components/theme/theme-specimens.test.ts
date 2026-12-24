import { describe, expect, it, vi } from 'vitest'
import { themeSpecimenOmissions, themeSpecimenSets } from './theme-specimens'

// Vitest has no MDX plugin here; the browser check draws the real prose.
vi.mock('./specimens/prose.mdx', () => ({ default: () => null }))

/** Every component with a spec, in every package: ui-react, mdx, widgets and inform. */
const specs = Object.keys(
  import.meta.glob('../../../../../packages/design/components/*/component.json')
).map(path => path.split('/').at(-2) ?? path)
const omitted = Object.keys(themeSpecimenOmissions)

const loaded = await Promise.all(themeSpecimenSets.map(set => set.load()))
const shown = new Set(
  loaded.flatMap(set => set.default.flatMap(group => group.specimens.flatMap(row => row.covers)))
)

describe('theme review page', () => {
  it('draws every component that has a spec', () => {
    const missing = specs.filter(name => !shown.has(name) && !omitted.includes(name))
    expect(missing, 'draw each in apps/docs/src/components/theme/specimens').toEqual([])
  })

  it('names only components that have a spec, each on one side', () => {
    expect([...shown, ...omitted].filter(name => !specs.includes(name))).toEqual([])
    expect(omitted.filter(name => shown.has(name))).toEqual([])
  })
})
