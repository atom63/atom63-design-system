import { type ComponentType, type LazyExoticComponent, lazy } from 'react'
import type { DocAreaId, PageSection } from './doc-taxonomy'
import {
  areaSectionSlugs,
  DOC_AREA_DEFAULTS,
  DOC_AREA_IDS,
  DOC_AREA_LABELS,
  labelFromSlug,
} from './doc-taxonomy'
import {
  componentCatalogGroups,
  componentCatalogItems,
  componentDocSlug,
} from './component-catalog'
import { loadChunk } from './load-chunk'

type MdxModule = { default: ComponentType }

const pageModules = import.meta.glob<MdxModule>('../pages/*.mdx')
const authoredPageSlugs = new Set(Object.keys(pageModules).map(slugFromPath))

export type { DocAreaId, PageSection }
export {
  areaForSlug,
  DOC_AREA_DEFAULTS,
  DOC_AREA_IDS,
  DOC_AREA_LABELS,
  isDocAreaId,
  pathForSlug,
} from './doc-taxonomy'

export type NavItem = {
  area: DocAreaId
  label: string
  slug: string
}

export type NavSection = {
  title: string
  items: NavItem[]
}

export type DocArea = {
  defaultSlug: string
  id: DocAreaId
  label: string
  sections: NavSection[]
  startLabel: string
}

function slugFromPath(path: string): string {
  return path.replace('../pages/', '').replace(/\.mdx$/, '')
}

export function isAuthoredPageSlug(slug: string): boolean {
  return authoredPageSlugs.has(slug)
}

/** Every page the site has: the authored MDX pages and one generated page per catalog component. */
const ALL_PAGE_SLUGS = [
  ...new Set([
    ...authoredPageSlugs,
    ...componentCatalogItems.map(item => componentDocSlug(item.slug)),
  ]),
]

function navItem(area: DocAreaId, slug: string): NavItem {
  return { area, label: labelFromSlug(slug), slug }
}

function docArea(id: DocAreaId): DocArea {
  const defaultSlug = DOC_AREA_DEFAULTS[id]
  return {
    defaultSlug,
    id,
    label: DOC_AREA_LABELS[id],
    sections: areaSectionSlugs(id, ALL_PAGE_SLUGS)
      .filter(section => section.slugs.length > 0)
      .map(section => ({
        title: section.title,
        items: section.slugs.map(slug => navItem(id, slug)),
      })),
    startLabel: labelFromSlug(defaultSlug),
  }
}

/** Components: the overview pages, then the catalog by group. */
function componentDocArea(): DocArea {
  const area = docArea('components')
  const catalogSlugs = new Set(componentCatalogItems.map(item => componentDocSlug(item.slug)))
  const listed = new Set(area.sections.flatMap(section => section.items.map(item => item.slug)))
  const unlisted = ALL_PAGE_SLUGS.filter(
    slug => slug.startsWith('component-') && !catalogSlugs.has(slug) && !listed.has(slug)
  ).sort()
  const [overview, ...rest] = area.sections
  const overviewSection: NavSection = {
    title: overview?.title ?? 'Overview',
    items: [...(overview?.items ?? []), ...unlisted.map(slug => navItem('components', slug))],
  }
  const catalogSections = componentCatalogGroups.flatMap(group =>
    group.items.length === 0
      ? []
      : [
          {
            title: group.title,
            items: group.items.map(item => navItem('components', componentDocSlug(item.slug))),
          },
        ]
  )

  return { ...area, sections: [overviewSection, ...rest, ...catalogSections] }
}

function buildDocAreas(): Record<DocAreaId, DocArea> {
  return {
    blocks: docArea('blocks'),
    components: componentDocArea(),
    docs: docArea('docs'),
    themes: docArea('themes'),
  }
}

export const DOC_AREAS = buildDocAreas()

const generatedComponentPages = Object.fromEntries(
  componentCatalogItems.map(item => [
    componentDocSlug(item.slug),
    lazy(async () => {
      const module = await loadChunk(() => import('../components/component-reference-page'))
      return { default: module.createComponentReferencePage(item.slug) }
    }),
  ])
)

const mdxPages = Object.fromEntries(
  Object.entries(pageModules).map(([path, loadModule]) => {
    const slug = slugFromPath(path)
    const Page = lazy(() => loadChunk(loadModule).then(module => ({ default: module.default })))
    return [slug, Page]
  })
)

export const PAGES: Record<string, LazyExoticComponent<ComponentType>> = {
  ...generatedComponentPages,
  ...mdxPages,
}

export type DocNavEntry = NavItem & { sectionTitle: string }

/** Sidebar reading order for one area, flattened for breadcrumbs and prev/next. */
function flattenArea(area: DocArea): DocNavEntry[] {
  return area.sections.flatMap(section =>
    section.items.map(item => ({ ...item, sectionTitle: section.title }))
  )
}

const AREA_READING_ORDER = Object.fromEntries(
  DOC_AREA_IDS.map(id => [id, flattenArea(DOC_AREAS[id])])
) as Record<DocAreaId, DocNavEntry[]>

export type DocNavigation = {
  current: DocNavEntry | null
  next: DocNavEntry | null
  previous: DocNavEntry | null
}

export function getDocNavigation(area: DocAreaId, slug: string): DocNavigation {
  const entries = AREA_READING_ORDER[area]
  const index = entries.findIndex(entry => entry.slug === slug)

  if (index === -1) {
    return { current: null, next: null, previous: null }
  }

  return {
    current: entries[index] ?? null,
    next: entries[index + 1] ?? null,
    previous: index > 0 ? (entries[index - 1] ?? null) : null,
  }
}

export function getAllDocEntries(): DocNavEntry[] {
  return DOC_AREA_IDS.flatMap(id => AREA_READING_ORDER[id])
}
