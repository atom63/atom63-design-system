import { PAGES } from './doc-pages'
import {
  areaForSlug,
  DEFAULT_DOC_AREA,
  DEFAULT_DOC_SLUG,
  DOC_AREA_DEFAULTS,
  DOC_AREA_IDS,
  type DocAreaId,
  isDocAreaId,
  isLegacyDocAreaId,
  LEGACY_DOC_AREA_DEFAULTS,
  LEGACY_DOC_SLUG_ALIASES,
  pathForDoc,
  pathForSlug,
  slugCandidatesForAddress,
} from './doc-taxonomy'

export { DEFAULT_DOC_AREA, DEFAULT_DOC_SLUG, pathForDoc, pathForSlug }

export type ResolvedDocTarget = {
  area: DocAreaId
  slug: string
}

function target(slug: string): ResolvedDocTarget {
  return { area: areaForSlug(slug), slug }
}

/** A full slug as an old address wrote it (`component-button`), after the old aliases. */
function pageSlug(segment: string | undefined): string | undefined {
  if (!segment) {
    return undefined
  }
  const aliased = LEGACY_DOC_SLUG_ALIASES[segment] ?? segment
  return aliased in PAGES ? aliased : undefined
}

/**
 * The page an address opens. Current addresses (`/components/button`) and the
 * old ones (`/components/component-button`, `/start/start-installation`,
 * `/patterns`) both resolve; `pathForSlug(result.slug)` is the current address.
 */
export function resolveDocTarget(areaOrSlug?: string, segment?: string): ResolvedDocTarget {
  if (isDocAreaId(areaOrSlug)) {
    if (!segment) {
      return { area: areaOrSlug, slug: DOC_AREA_DEFAULTS[areaOrSlug] }
    }
    const current = slugCandidatesForAddress(areaOrSlug, segment).find(slug => slug in PAGES)
    // A page that moved to another area keeps its last segment (`/themes/personalization`).
    const moved = DOC_AREA_IDS.flatMap(area => slugCandidatesForAddress(area, segment)).find(
      slug => slug in PAGES
    )
    const slug = current ?? pageSlug(segment) ?? moved
    return slug ? target(slug) : { area: areaOrSlug, slug: DOC_AREA_DEFAULTS[areaOrSlug] }
  }

  if (isLegacyDocAreaId(areaOrSlug)) {
    return target(pageSlug(segment) ?? LEGACY_DOC_AREA_DEFAULTS[areaOrSlug])
  }

  const rootSlug = pageSlug(areaOrSlug)
  if (rootSlug) {
    return target(rootSlug)
  }

  return { area: DEFAULT_DOC_AREA, slug: DEFAULT_DOC_SLUG }
}

export function slugFromPath(pathname = window.location.pathname): string {
  const [, firstSegment, secondSegment] = pathname.split('/')
  return resolveDocTarget(firstSegment, secondSegment).slug
}
