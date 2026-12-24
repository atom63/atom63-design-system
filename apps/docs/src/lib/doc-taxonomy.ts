/**
 * Pure doc taxonomy — no `import.meta.glob`, so the Vite config can import it
 * when generating `llms.txt` and the markdown twins.
 */

/**
 * The site has four areas, one per top navigation entry. A page's slug keeps
 * the prefix of its source file (`component-button`, `foundation-colors`); its
 * address drops it (`/components/button`, `/docs/colors`).
 */
export type DocAreaId = 'docs' | 'components' | 'blocks' | 'themes'

/** Areas the site had before the four-entry navigation; their addresses still resolve. */
export type LegacyDocAreaId = 'architecture' | 'foundations' | 'patterns' | 'start' | 'system'

export type PageSection =
  'architecture' | 'component' | 'decision' | 'foundation' | 'pattern' | 'start' | 'theme'

/** Nav label when slug-based inference is wrong. */
export const NAV_LABEL_OVERRIDES: Record<string, string> = {
  home: 'Introduction',
  'architecture-appearance-ui': 'Appearance UI',
  'architecture-overview': 'Overview',
  'start-ai-agents': 'For AI agents',
  'start-cli': 'CLI and MCP',
  'start-installation-nextjs': 'Next.js',
  'start-installation-vite': 'Vite',
  'foundation-accessibility': 'Accessibility',
  'foundation-overview': 'Overview',
  'theme-dark-mode': 'Dark mode',
  'component-overview': 'Overview',
  'decision-adrs': 'Decision records',
  'decision-adr-0001-base-ui-primitive-layer': 'ADR 0001: Base UI primitives',
  'decision-adr-0002-dtcg-single-token-source': 'ADR 0002: DTCG token source',
  'decision-adr-0003-one-component-contract': 'ADR 0003: One component contract',
  'decision-adr-0004-shadcn-close-not-identical': 'ADR 0004: Close to shadcn',
  'decision-adr-0005-themes-as-axes': 'ADR 0005: Themes as axes',
  'decision-adr-0006-agent-interface': 'ADR 0006: Agent interface',
  'decision-adr-0007-readiness-bar-and-review': 'ADR 0007: Readiness bar',
  'decision-adr-0008-figma-scratchpad-code-source': 'ADR 0008: Figma scratchpad',
  'decision-adr-0009-opinionated-open-source-for-ai-products': 'ADR 0009: Positioning',
  'decision-adr-0010-one-code-source-design-point-of-view': 'ADR 0010: One code source',
  'decision-adr-0011-production-only-hosting-previews-on-own-machine':
    'ADR 0011: Production-only hosting',
  'foundation-z-index': 'Z-index',
  icon: 'Icons',
  'pattern-layout': 'Page layout',
  'pattern-agent': 'Agent runtime',
  'pattern-mdx': 'MDX content',
  'pattern-mdx-blocks': 'MDX blocks',
  'pattern-templates': 'Page templates',
  'theme-builder': 'Theme builder',
  'theme-review': 'Theme review',
  'theme-overview': 'Theme axes',
  'theme-extending': 'Extend Atom63',
}

export type DocSectionSpec = {
  /** Further pages that belong here, after `slugs`, in slug order. */
  match?: (slug: string) => boolean
  slugs: readonly string[]
  title: string
}

/**
 * Each area's sidebar, in reading order. The area's default page leads its
 * first section. The component catalog groups follow the Components sections;
 * they come from `component-catalog.ts`.
 */
export const DOC_AREA_SECTIONS: Record<DocAreaId, readonly DocSectionSpec[]> = {
  docs: [
    {
      title: 'Get started',
      slugs: [
        'home',
        'start-installation',
        'start-installation-vite',
        'start-installation-nextjs',
        'start-ai-agents',
        'start-cli',
        'architecture-changelog',
      ],
    },
    {
      title: 'Guides',
      slugs: [
        'foundation-designing-in-code',
        'foundation-craft-rubric',
        'pattern-layout',
        'pattern-section-header',
        'pattern-local-layout',
      ],
    },
    {
      title: 'Foundations',
      slugs: [
        'foundation-overview',
        'foundation-colors',
        'foundation-surface-model',
        'foundation-typography',
        'foundation-spacing',
        'foundation-radius',
        'foundation-effects',
        'foundation-z-index',
        'foundation-motion',
        'foundation-interaction-states',
        'foundation-accessibility',
      ],
    },
    {
      title: 'Theming',
      slugs: [
        'theme-overview',
        'theme-dark-mode',
        'theme-system',
        'foundation-personalization',
        'architecture-appearance-ui',
        'theme-extending',
      ],
    },
    {
      title: 'Packages',
      slugs: [
        'pattern-inform',
        'pattern-agent',
        'pattern-widgets',
        'pattern-media',
        'pattern-mdx',
        'pattern-mdx-blocks',
      ],
    },
    {
      title: 'Architecture',
      slugs: ['architecture-overview', 'architecture-preview-exports', 'decision-adrs'],
      match: slug => slug.startsWith('decision-adr-'),
    },
  ],
  components: [
    {
      title: 'Overview',
      slugs: ['component-overview', 'component-contract', 'component-platforms'],
    },
  ],
  blocks: [{ title: 'Blocks', slugs: ['pattern-templates'] }],
  themes: [{ title: 'Themes', slugs: ['theme-builder', 'theme-review'] }],
}

export const DOC_AREA_DEFAULTS: Record<DocAreaId, string> = {
  docs: 'home',
  components: 'component-overview',
  blocks: 'pattern-templates',
  themes: 'theme-builder',
}

export const DOC_AREA_LABELS: Record<DocAreaId, string> = {
  docs: 'Docs',
  components: 'Components',
  blocks: 'Blocks',
  themes: 'Themes',
}

export const DOC_AREA_IDS = ['docs', 'components', 'blocks', 'themes'] as const

/**
 * Areas that are one full-width page (a gallery or a tool) rather than a set
 * of pages to read, so they have no sidebar.
 */
export const SIDEBARLESS_AREAS: ReadonlySet<DocAreaId> = new Set(['blocks', 'themes'])

/** The page an old area address (`/start`, `/patterns`) opened. */
export const LEGACY_DOC_AREA_DEFAULTS: Record<LegacyDocAreaId, string> = {
  architecture: 'architecture-overview',
  foundations: 'foundation-designing-in-code',
  patterns: 'pattern-layout',
  start: 'home',
  system: 'home',
}

export const LEGACY_DOC_SLUG_ALIASES: Record<string, string> = {
  'architecture-component-contract': 'component-contract',
  'architecture-implementation-status': 'foundation-personalization',
  'architecture-theme-system': 'theme-system',
  'theme-button': 'component-button',
  'theme-button-group': 'component-button-group',
  'theme-input': 'component-input',
  'theme-menu-popup': 'component-dropdown-menu',
  'theme-segment-control': 'component-segmented-control',
  'theme-tabs': 'component-tabs',
}

/** Address segment when dropping the slug's prefix would be unclear or collide. */
const ADDRESS_SLUG_OVERRIDES: Record<string, string> = {
  'architecture-overview': 'architecture',
  'decision-adrs': 'decisions',
  'foundation-overview': 'foundations',
  'pattern-layout': 'page-layout',
  'pattern-templates': 'templates',
  'theme-overview': 'theming',
  'theme-system': 'theme-system',
}

const SECTION_PREFIXES: Array<[string, PageSection]> = [
  ['component-', 'component'],
  ['architecture-', 'architecture'],
  ['decision-', 'decision'],
  ['foundation-', 'foundation'],
  ['pattern-', 'pattern'],
  ['start-', 'start'],
  ['theme-', 'theme'],
]

function slugToLabel(slug: string): string {
  return slug
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

/** `empty-state` -> `Empty state` */
function humanizeSlug(slug: string): string {
  return slug
    .split('-')
    .map((word, index) => (index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(' ')
}

export function labelFromSlug(slug: string): string {
  const override = NAV_LABEL_OVERRIDES[slug]
  if (override) {
    return override
  }

  for (const [prefix] of SECTION_PREFIXES) {
    if (slug.startsWith(prefix)) {
      return humanizeSlug(slug.slice(prefix.length))
    }
  }

  return slugToLabel(slug)
}

export function parsePageSection(slug: string): PageSection | null {
  if (slug === 'home') {
    return null
  }

  for (const [prefix, section] of SECTION_PREFIXES) {
    if (slug.startsWith(prefix)) {
      return section
    }
  }

  return null
}

/** Which area a page sits in: the area whose sidebar lists it. */
export function areaForSlug(slug: string): DocAreaId {
  for (const area of DOC_AREA_IDS) {
    for (const section of DOC_AREA_SECTIONS[area]) {
      if (section.slugs.includes(slug) || section.match?.(slug)) {
        return area
      }
    }
  }
  return slug.startsWith('component-') ? 'components' : DEFAULT_DOC_AREA
}

/** The slugs of each section of `area`, from every page slug the site has. */
export function areaSectionSlugs(
  area: DocAreaId,
  allSlugs: Iterable<string>
): Array<{ slugs: string[]; title: string }> {
  const known = new Set(allSlugs)
  return DOC_AREA_SECTIONS[area].map(section => {
    const listed = section.slugs.filter(slug => known.has(slug))
    const matched = section.match
      ? [...known].filter(slug => !listed.includes(slug) && section.match?.(slug)).sort()
      : []
    return { slugs: [...listed, ...matched], title: section.title }
  })
}

export function isDocAreaId(value: string | undefined): value is DocAreaId {
  return Boolean(value && (DOC_AREA_IDS as readonly string[]).includes(value))
}

export function isLegacyDocAreaId(value: string | undefined): value is LegacyDocAreaId {
  return Boolean(value && Object.hasOwn(LEGACY_DOC_AREA_DEFAULTS, value))
}

export const DEFAULT_DOC_AREA: DocAreaId = 'docs'
export const DEFAULT_DOC_SLUG = 'home'

/** The last segment of a page's address: its slug without the prefix. */
export function addressSlug(slug: string): string {
  const override = ADDRESS_SLUG_OVERRIDES[slug]
  if (override) {
    return override
  }
  for (const [prefix] of SECTION_PREFIXES) {
    if (slug.startsWith(prefix)) {
      return slug.slice(prefix.length)
    }
  }
  return slug
}

/** The slugs whose address in `area` could be `segment`. */
export function slugCandidatesForAddress(area: DocAreaId, segment: string): string[] {
  const overridden = Object.entries(ADDRESS_SLUG_OVERRIDES)
    .filter(([slug, address]) => address === segment && areaForSlug(slug) === area)
    .map(([slug]) => slug)
  const prefixed = SECTION_PREFIXES.map(([prefix]) => `${prefix}${segment}`)
  return [...overridden, ...prefixed, segment].filter(
    slug => areaForSlug(slug) === area && addressSlug(slug) === segment
  )
}

export function pathForDoc(area: DocAreaId, slug = DOC_AREA_DEFAULTS[area]): string {
  if (slug === DOC_AREA_DEFAULTS[area]) {
    return `/${area}`
  }

  return `/${area}/${addressSlug(slug)}`
}

/** A page's address, from its slug alone. */
export function pathForSlug(slug: string): string {
  return pathForDoc(areaForSlug(slug), slug)
}
