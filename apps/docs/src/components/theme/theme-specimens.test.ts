import { describe, expect, it } from 'vitest'
import { componentCatalogItems } from '../../lib/component-catalog'
import { themeSpecimenGroups, themeSpecimenOmissions } from './theme-specimens'

const shown = new Set(
  themeSpecimenGroups.flatMap(group => group.specimens.flatMap(specimen => specimen.covers))
)
const omitted = Object.keys(themeSpecimenOmissions)
const catalog = componentCatalogItems.map(item => item.slug as string)

describe('theme review page', () => {
  it('shows every catalog component or says why it does not', () => {
    const missing = catalog.filter(slug => !shown.has(slug) && !omitted.includes(slug))
    expect(missing, 'add each to themeSpecimenGroups or themeSpecimenOmissions').toEqual([])
  })

  it('names only catalog components, each on one side', () => {
    expect([...shown, ...omitted].filter(slug => !catalog.includes(slug))).toEqual([])
    expect(omitted.filter(slug => shown.has(slug))).toEqual([])
  })
})
