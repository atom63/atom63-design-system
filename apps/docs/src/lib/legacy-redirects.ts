/**
 * Permanent redirects from the addresses the site used before its four-entry
 * navigation (`/start/start-installation`, `/components/component-button`)
 * to the current ones. `vercel.json` carries them; `legacy-redirects.test.ts`
 * fails when it falls behind (run it with `UPDATE_REDIRECTS=1` to rewrite it).
 */
import { pathForSlug } from './doc-taxonomy'

export type Redirect = { destination: string; source: string; statusCode: 301 }

const OLD_AREA_DEFAULTS = {
  architecture: 'architecture-overview',
  components: 'component-overview',
  foundations: 'foundation-designing-in-code',
  patterns: 'pattern-layout',
  start: 'home',
  themes: 'theme-overview',
} as const

type OldArea = keyof typeof OLD_AREA_DEFAULTS

const OLD_AREA_PREFIXES: Array<[string, OldArea]> = [
  ['architecture-', 'architecture'],
  ['decision-', 'architecture'],
  ['component-', 'components'],
  ['foundation-', 'foundations'],
  ['pattern-', 'patterns'],
  ['start-', 'start'],
  ['theme-', 'themes'],
]

/** Short addresses whose page later moved, merged into another or went away, with the page each one opens. */
const MOVED_SHORT_ADDRESSES: Record<string, string> = {
  '/components/art-plate': 'component-overview',
  '/components/layered-scene': 'component-overview',
  '/components/preview-card': 'component-hover-card',
  '/components/spot': 'component-overview',
  '/themes/appearance-ui': 'architecture-appearance-ui',
  '/themes/extending': 'theme-extending',
  '/themes/overview': 'theme-overview',
  '/themes/personalization': 'foundation-personalization',
  '/themes/system': 'theme-system',
}

/** Pages that left the site for the repository. */
const RETIRED_PAGES: Record<string, string> = {
  'decision-roadmap': 'docs/design-system/roadmap-next.md',
  'decision-token-optimization-plan': 'docs/design-system/token-optimization-plan.md',
}

const REPOSITORY_BLOB_URL = 'https://github.com/atom63/atom63-design-system/blob/main/'

function oldArea(slug: string): OldArea {
  return OLD_AREA_PREFIXES.find(([prefix]) => slug.startsWith(prefix))?.[1] ?? 'start'
}

function oldPath(slug: string): string {
  const area = oldArea(slug)
  return OLD_AREA_DEFAULTS[area] === slug ? `/${area}` : `/${area}/${slug}`
}

function withTwin(source: string, destination: string): Redirect[] {
  return [
    { source, destination, statusCode: 301 },
    { source: `${source}.md`, destination: `${destination}.md`, statusCode: 301 },
  ]
}

/** Every redirect, from the authored page slugs (`src/pages/*.mdx`). */
export function legacyRedirects(authoredSlugs: Iterable<string>): Redirect[] {
  const redirects: Redirect[] = [
    { source: '/system', destination: '/docs', statusCode: 301 },
    { source: '/system/:slug', destination: '/docs', statusCode: 301 },
  ]
  // `/components` and `/themes` are still area addresses, so they never redirect.
  const seen = new Set<string>(['/components', '/themes'])
  const add = (source: string, destination: string) => {
    if (source === destination || seen.has(source)) {
      return
    }
    seen.add(source)
    redirects.push(...withTwin(source, destination))
  }

  // An old area address opens the page it used to.
  for (const [area, slug] of Object.entries(OLD_AREA_DEFAULTS)) {
    add(`/${area}`, pathForSlug(slug))
  }

  for (const slug of [...authoredSlugs].sort()) {
    if (!slug.startsWith('component-')) {
      add(oldPath(slug), pathForSlug(slug))
    }
  }
  add('/components/component-overview', pathForSlug('component-overview'))
  for (const [source, slug] of Object.entries(MOVED_SHORT_ADDRESSES)) {
    add(source, pathForSlug(slug))
  }

  for (const [slug, repoPath] of Object.entries(RETIRED_PAGES)) {
    redirects.push({
      source: oldPath(slug),
      destination: `${REPOSITORY_BLOB_URL}${repoPath}`,
      statusCode: 301,
    })
  }

  // Generated component pages are not authored files; one pattern covers them and their twins.
  redirects.push({
    source: '/components/component-:slug',
    destination: '/components/:slug',
    statusCode: 301,
  })

  return redirects
}
