import { describe, expect, it } from 'vitest'
import {
  areaForSlug,
  DOC_AREA_DEFAULTS,
  DOC_AREA_IDS,
  DOC_AREA_LABELS,
  DOC_AREAS,
  getAllDocEntries,
  getDocNavigation,
  isAuthoredPageSlug,
  isDocAreaId,
  PAGES,
} from './doc-pages'
import { pathForSlug, resolveDocTarget } from './doc-routing'
import { componentCatalogItems, componentDocSlug } from './component-catalog'
import { LEGACY_DOC_SLUG_ALIASES, labelFromSlug } from './doc-taxonomy'

describe('DOC_AREA_IDS', () => {
  it('has one area per top navigation entry', () => {
    expect([...DOC_AREA_IDS]).toEqual(['docs', 'components', 'blocks', 'themes'])
  })
})

describe('DOC_AREA_DEFAULTS', () => {
  it('each area opens on its first page', () => {
    expect(DOC_AREA_DEFAULTS).toEqual({
      blocks: 'pattern-templates',
      components: 'component-overview',
      docs: 'home',
      themes: 'theme-builder',
    })
    for (const id of DOC_AREA_IDS) {
      expect(DOC_AREAS[id].sections[0]?.items[0]?.slug).toBe(DOC_AREA_DEFAULTS[id])
    }
  })
})

describe('isDocAreaId', () => {
  it('returns true for valid area ids', () => {
    for (const id of DOC_AREA_IDS) {
      expect(isDocAreaId(id)).toBe(true)
    }
  })

  it('returns false for old and invalid values', () => {
    expect(isDocAreaId('system')).toBe(false)
    expect(isDocAreaId('start')).toBe(false)
    expect(isDocAreaId('unknown')).toBe(false)
    expect(isDocAreaId(undefined)).toBe(false)
  })
})

describe('areaForSlug', () => {
  it('places pages by their sidebar, not their prefix', () => {
    expect(areaForSlug('home')).toBe('docs')
    expect(areaForSlug('architecture-changelog')).toBe('docs')
    expect(areaForSlug('foundation-colors')).toBe('docs')
    expect(areaForSlug('pattern-inform')).toBe('docs')
    expect(areaForSlug('decision-adr-0005-themes-as-axes')).toBe('docs')
    expect(areaForSlug('foundation-personalization')).toBe('docs')
    expect(areaForSlug('architecture-appearance-ui')).toBe('docs')
    expect(areaForSlug('theme-builder')).toBe('themes')
    expect(areaForSlug('pattern-templates')).toBe('blocks')
    expect(areaForSlug('component-button')).toBe('components')
    expect(areaForSlug('component-sidebar')).toBe('components')
  })
})

describe('DOC_AREAS', () => {
  it('has keys for all areas', () => {
    expect(Object.keys(DOC_AREAS).sort()).toEqual([...DOC_AREA_IDS].sort())
  })

  it('groups each sidebar into its sections', () => {
    expect(DOC_AREAS.docs.sections.map(section => section.title)).toEqual([
      'Get started',
      'Guides',
      'Foundations',
      'Theming',
      'Packages',
      'Architecture',
    ])
    expect(DOC_AREAS.components.sections.map(section => section.title)).toEqual([
      'Overview',
      'Actions',
      'Forms and selection',
      'Navigation',
      'Overlays',
      'Content and surfaces',
      'Feedback and utilities',
    ])
    expect(DOC_AREAS.themes.sections.map(section => section.title)).toEqual(['Themes'])
    expect(DOC_AREAS.blocks.sections.map(section => section.title)).toEqual(['Blocks'])
  })

  it('each area has required properties', () => {
    for (const id of DOC_AREA_IDS) {
      const area = DOC_AREAS[id]
      expect(area.id).toBe(id)
      expect(area.label).toBe(DOC_AREA_LABELS[id])
      expect(area.defaultSlug).toBe(DOC_AREA_DEFAULTS[id])
    }
  })
})

describe('page addresses', () => {
  it('drop the slug prefix', () => {
    expect(pathForSlug('home')).toBe('/docs')
    expect(pathForSlug('start-installation')).toBe('/docs/installation')
    expect(pathForSlug('foundation-colors')).toBe('/docs/colors')
    expect(pathForSlug('architecture-overview')).toBe('/docs/architecture')
    expect(pathForSlug('decision-adrs')).toBe('/docs/decisions')
    expect(pathForSlug('component-overview')).toBe('/components')
    expect(pathForSlug('component-button')).toBe('/components/button')
    expect(pathForSlug('pattern-templates')).toBe('/blocks')
    expect(pathForSlug('theme-builder')).toBe('/themes')
    expect(pathForSlug('theme-overview')).toBe('/docs/theming')
    expect(pathForSlug('foundation-personalization')).toBe('/docs/personalization')
  })

  it('are unique and resolve back to their page', () => {
    const paths = Object.keys(PAGES).map(pathForSlug)
    expect(new Set(paths).size).toBe(paths.length)
    for (const slug of Object.keys(PAGES)) {
      const [, area, segment] = pathForSlug(slug).split('/')
      expect(resolveDocTarget(area, segment)).toEqual({ area: areaForSlug(slug), slug })
    }
  })
})

describe('old addresses', () => {
  it('still open the page they named', () => {
    expect(resolveDocTarget('components', 'component-button').slug).toBe('component-button')
    expect(resolveDocTarget('start', 'start-installation').slug).toBe('start-installation')
    expect(resolveDocTarget('start').slug).toBe('home')
    expect(resolveDocTarget('patterns').slug).toBe('pattern-layout')
    expect(resolveDocTarget('foundations').slug).toBe('foundation-designing-in-code')
    expect(resolveDocTarget('architecture').slug).toBe('architecture-overview')
    expect(resolveDocTarget('system').slug).toBe('home')
    expect(resolveDocTarget('themes', 'personalization').slug).toBe('foundation-personalization')
    expect(resolveDocTarget('foundations', 'foundation-personalization')).toEqual({
      area: 'docs',
      slug: 'foundation-personalization',
    })
  })

  it('follow the older slug aliases', () => {
    expect(resolveDocTarget('architecture', 'architecture-component-contract')).toEqual({
      area: 'components',
      slug: 'component-contract',
    })
    expect(resolveDocTarget('architecture', 'architecture-theme-system')).toEqual({
      area: 'docs',
      slug: 'theme-system',
    })
    expect(resolveDocTarget('architecture', 'architecture-implementation-status')).toEqual({
      area: 'docs',
      slug: 'foundation-personalization',
    })
    const movedThemePages = [
      ['theme-button', 'component-button'],
      ['theme-button-group', 'component-button-group'],
      ['theme-input', 'component-input'],
      ['theme-menu-popup', 'component-dropdown-menu'],
      ['theme-segment-control', 'component-segmented-control'],
      ['theme-tabs', 'component-tabs'],
    ] as const
    for (const [legacySlug, canonicalSlug] of movedThemePages) {
      expect(resolveDocTarget('themes', legacySlug)).toEqual({
        area: 'components',
        slug: canonicalSlug,
      })
    }
  })
})

describe('site home navigation', () => {
  it('keeps the home page searchable and leads into installation', () => {
    expect(getAllDocEntries().some(entry => entry.slug === 'home')).toBe(true)
    expect(getDocNavigation('docs', 'home').next?.slug).toBe('start-installation')
  })
})

describe('PAGES', () => {
  it('is a non-empty object with string keys', () => {
    const keys = Object.keys(PAGES)
    expect(keys.length).toBeGreaterThan(0)
    for (const key of keys) {
      expect(typeof key).toBe('string')
    }
  })

  it('provides a canonical page for every public component family', () => {
    for (const item of componentCatalogItems) {
      expect(PAGES).toHaveProperty(componentDocSlug(item.slug))
    }
  })

  it('includes every canonical page exactly once in reading order', () => {
    const entries = getAllDocEntries()
    const slugs = entries.map(entry => entry.slug)

    expect(new Set(slugs).size).toBe(slugs.length)
    expect([...slugs].sort()).toEqual(Object.keys(PAGES).sort())
    for (const entry of entries) {
      expect(entry.label).toBe(labelFromSlug(entry.slug))
    }
  })

  it('does not emit legacy aliases as canonical pages', () => {
    for (const legacySlug of Object.keys(LEGACY_DOC_SLUG_ALIASES)) {
      expect(PAGES).not.toHaveProperty(legacySlug)
      expect(getAllDocEntries().some(entry => entry.slug === legacySlug)).toBe(false)
    }
  })

  it('distinguishes authored component guides from generated references', () => {
    expect(isAuthoredPageSlug('component-button')).toBe(true)
    expect(isAuthoredPageSlug('component-sidebar')).toBe(false)

    const authoredGuides = componentCatalogItems
      .map(item => componentDocSlug(item.slug))
      .filter(isAuthoredPageSlug)
      .sort()
    expect(authoredGuides).toEqual([
      'component-avatar',
      'component-badge',
      'component-button',
      'component-button-group',
      'component-dropdown-menu',
      'component-field',
      'component-form',
      'component-input',
      'component-segmented-control',
      'component-select',
      'component-tabs',
      'component-textarea',
    ])
  })
})
