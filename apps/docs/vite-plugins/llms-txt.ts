import fs from 'node:fs/promises'
import path from 'node:path'
import type { Plugin } from 'vite'
import {
  craftCriteria,
  craftCriterionMarkdown,
} from '../../../scripts/design-system/lib/craft-rubric.mjs'
import {
  componentCatalogGroups,
  componentCatalogItems,
  componentDocSlug,
} from '../src/lib/component-catalog'
import {
  componentAxisGuidanceSectionMarkdown,
  componentDocMarkdown,
  componentReferenceMarkdown,
  isComponentDocSlug,
  componentGuidanceMarkdown,
  componentUsageMarkdown,
} from '../src/lib/component-docs'
import type { ComponentSpecSource } from '../src/lib/component-spec'
import {
  areaForSlug,
  areaSectionSlugs,
  DOC_AREA_IDS,
  DOC_AREA_LABELS,
  type DocAreaId,
  labelFromSlug,
  pathForDoc,
} from '../src/lib/doc-taxonomy'
import { mdxBlockPropsMarkdown } from '../src/lib/mdx-block-props'
import { themeSignaturesMarkdown } from '../src/lib/theme-signatures'
import { mdxToMarkdown } from '../src/lib/mdx-to-markdown'
import { buildChangelogMarkdown } from './changelog-data'
import { readLayoutProps, readMdxBlockProps } from './mdx-block-props'
import { readRepoDocRoutes, repoDocPathFromSource, rewriteRepoDocMarkdown } from './repo-docs'

const SITE_TITLE = 'ATOM63 Design System'
const SITE_SUMMARY =
  'Atom63 is an open-source React design system where the look (`theme`) and the habits (`os`, macOS or Windows) are two separate settings: components, themes, tokens and contracts, for people and coding agents.'

export type DocEntry = {
  area: DocAreaId
  componentSlug?: string
  label: string
  route: string
  slug: string
}

export async function readEntries(pagesDir: string): Promise<DocEntry[]> {
  const files = await fs.readdir(pagesDir)
  const slugs = files.filter(file => file.endsWith('.mdx')).map(file => file.slice(0, -4))
  const discoveredSlugs = new Set(slugs)

  for (const item of componentCatalogItems) {
    const slug = componentDocSlug(item.slug)
    if (!discoveredSlugs.has(slug)) {
      slugs.push(slug)
    }
  }

  const entries = new Map<string, DocEntry>()
  for (const slug of slugs) {
    const area = areaForSlug(slug)
    const componentItem = componentCatalogItems.find(item => componentDocSlug(item.slug) === slug)
    entries.set(slug, {
      area,
      componentSlug: discoveredSlugs.has(slug) ? undefined : componentItem?.slug,
      label: slug === 'home' ? 'Design system home' : labelFromSlug(slug),
      route: pathForDoc(area, slug),
      slug,
    })
  }

  const ordered: DocEntry[] = []
  const appended = new Set<string>()
  const append = (slug: string) => {
    const entry = entries.get(slug)
    if (entry && !appended.has(slug)) {
      ordered.push(entry)
      appended.add(slug)
    }
  }

  // The sidebar's reading order, area by area; the component catalog follows the Components sections.
  for (const area of DOC_AREA_IDS) {
    for (const section of areaSectionSlugs(area, slugs)) {
      for (const slug of section.slugs) {
        append(slug)
      }
    }
    if (area === 'components') {
      for (const group of componentCatalogGroups) {
        for (const item of group.items) {
          append(componentDocSlug(item.slug))
        }
      }
    }
  }

  for (const slug of slugs) {
    append(slug)
  }

  return ordered
}

/** `/` -> `/index.md`, `/components/button` -> `/components/button.md` */
export function markdownRoute(route: string): string {
  return route === '/' ? '/index.md' : `${route}.md`
}

export function firstParagraph(source: string): string {
  const body = source
    .split('\n')
    .filter(line => !line.startsWith('#'))
    .join('\n')
    .trim()

  const paragraph = body.split('\n\n')[0] ?? ''
  return paragraph.replace(/\s+/g, ' ').slice(0, 200)
}

/** The craft rubric page renders each criterion from data; spell it out for the Markdown twin. */
function expandCraftCriteria(source: string): string {
  return source.replace(/^<CraftCriterion id="([^"]+)" \/>$/gm, (tag, id: string) => {
    const criterion = craftCriteria.find(entry => entry.id === id)
    return criterion ? craftCriterionMarkdown(criterion) : tag
  })
}

/** The themes page renders each theme's signature from the registry; spell it out for the Markdown twin. */
function expandThemeSignatures(source: string): string {
  return source.replace(/^<ThemeSignatures \/>$/gm, () => themeSignaturesMarkdown())
}

/** The MDX blocks page renders props tables from the blocks' types; spell them out for the Markdown twin. */
function expandMdxBlockProps(source: string): string {
  return source
    .replace(/^<MdxBlockProps name="([^"]+)" \/>$/gm, (_tag, name: string) =>
      mdxBlockPropsMarkdown(readMdxBlockProps(), name)
    )
    .replace(/^<LayoutProps name="([^"]+)" \/>$/gm, (_tag, name: string) =>
      mdxBlockPropsMarkdown(readLayoutProps(), name)
    )
}

/** Authored component pages render catalog text through components; spell it out for the Markdown twin. */
function expandComponentGuidance(source: string): string {
  return source
    .replace(
      /^<ComponentGuidanceSection slug="([^"]+)" \/>$/gm,
      (tag, slug: string) => componentAxisGuidanceSectionMarkdown(slug) || tag
    )
    .replace(
      /^<ComponentGuidanceList slug="([^"]+)" \/>$/gm,
      (tag, slug: string) => componentGuidanceMarkdown(slug) || tag
    )
    .replace(
      /^<ComponentUsage slug="([^"]+)" \/>$/gm,
      (tag, slug: string) => componentUsageMarkdown(slug) || tag
    )
}

/** The root, `./calendar`, `./chart` and `./layout` entries, which together export every component family. */
export async function readUiReactIndexSource(pagesDir: string): Promise<string> {
  const sources = await Promise.all(
    ['index.ts', 'calendar/index.ts', 'chart/index.ts', 'layout/index.ts'].map(file =>
      fs.readFile(path.resolve(pagesDir, '../../../../packages/ui-react/src', file), 'utf8')
    )
  )
  return sources.join('\n')
}

/** A component's design spec, read from packages/design (the page reads the same file through Vite). */
async function readComponentSpec(
  pagesDir: string,
  componentSlug: string
): Promise<ComponentSpecSource | undefined> {
  const specPath = path.resolve(
    pagesDir,
    '../../../../packages/design/components',
    componentSlug,
    'component.json'
  )
  try {
    return JSON.parse(await fs.readFile(specPath, 'utf8')) as ComponentSpecSource
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined
    throw error
  }
}

export async function readEntryMarkdown(
  pagesDir: string,
  entry: DocEntry,
  uiReactIndexSource: string
): Promise<string> {
  if (entry.slug === 'architecture-changelog') {
    return buildChangelogMarkdown(path.resolve(pagesDir, '../../../..'))
  }

  if (entry.componentSlug) {
    return componentDocMarkdown(entry.componentSlug, uiReactIndexSource, {
      demo: await fs.readFile(
        path.resolve(pagesDir, '../demos', `${entry.componentSlug}.tsx`),
        'utf8'
      ),
      spec: await readComponentSpec(pagesDir, entry.componentSlug),
    })
  }

  const source = await fs.readFile(path.join(pagesDir, `${entry.slug}.mdx`), 'utf8')
  const repoDocPath = repoDocPathFromSource(source)
  if (repoDocPath) {
    const repoDoc = await fs.readFile(path.resolve(pagesDir, '../../../..', repoDocPath), 'utf8')
    return rewriteRepoDocMarkdown(repoDoc.trim(), repoDocPath, readRepoDocRoutes(pagesDir))
  }
  const markdown = mdxToMarkdown(
    expandThemeSignatures(expandMdxBlockProps(expandComponentGuidance(expandCraftCriteria(source))))
  )
  if (!isComponentDocSlug(entry.slug)) {
    return markdown
  }

  const componentSlug = componentCatalogItems.find(
    item => componentDocSlug(item.slug) === entry.slug
  )?.slug
  const reference = componentSlug
    ? componentReferenceMarkdown(
        componentSlug,
        uiReactIndexSource,
        await readComponentSpec(pagesDir, componentSlug)
      )
    : ''
  return reference ? `${markdown}\n\n${reference}` : markdown
}

export async function buildLlmsTxt(
  pagesDir: string,
  entries: DocEntry[],
  uiReactIndexSource: string
): Promise<string> {
  const byArea = new Map<DocAreaId, DocEntry[]>()
  for (const entry of entries) {
    byArea.set(entry.area, [...(byArea.get(entry.area) ?? []), entry])
  }

  const sections = await Promise.all(
    DOC_AREA_IDS.filter(area => byArea.has(area)).map(async area => {
      const lines = await Promise.all(
        (byArea.get(area) ?? []).map(async entry => {
          const source = await readEntryMarkdown(pagesDir, entry, uiReactIndexSource)
          return `- [${entry.label}](${markdownRoute(entry.route)}): ${firstParagraph(source)}`
        })
      )
      return `## ${DOC_AREA_LABELS[area]}\n\n${lines.join('\n')}`
    })
  )

  return `# ${SITE_TITLE}\n\n> ${SITE_SUMMARY}\n\n${sections.join('\n\n')}\n`
}

/** Route (`/components/button`) -> page slug, mirroring `pathForDoc`. */
function slugForMarkdownRequest(url: string, entries: DocEntry[]): string | null {
  return entries.find(entry => markdownRoute(entry.route) === url)?.slug ?? null
}

const VIRTUAL_MARKDOWN_ID = 'virtual:atom63-doc-markdown'
const RESOLVED_MARKDOWN_ID = `\0${VIRTUAL_MARKDOWN_ID}`

async function buildMarkdownModule(pagesDir: string): Promise<string> {
  const entries = await readEntries(pagesDir)
  const uiReactIndexSource = await readUiReactIndexSource(pagesDir)
  const pairs = await Promise.all(
    entries.map(async entry => {
      return [entry.slug, await readEntryMarkdown(pagesDir, entry, uiReactIndexSource)] as const
    })
  )

  return `export default ${JSON.stringify(Object.fromEntries(pairs))}\n`
}

/**
 * Serves `llms.txt`, per-page `.md` twins, and a `virtual:atom63-doc-markdown`
 * module the client search index reads. The MDX plugin compiles `.mdx` before
 * Vite's `?raw` suffix applies, so plain markdown has to come from here.
 */
export function llmsTxtPlugin(appRoot: string): Plugin {
  const pagesDir = path.join(appRoot, 'src/pages')

  return {
    name: 'design-system-llms-txt',

    resolveId(id) {
      return id === VIRTUAL_MARKDOWN_ID ? RESOLVED_MARKDOWN_ID : null
    },

    async load(id) {
      return id === RESOLVED_MARKDOWN_ID ? await buildMarkdownModule(pagesDir) : null
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? '').split('?')[0] ?? ''

        if (url === '/llms.txt') {
          const entries = await readEntries(pagesDir)
          const uiReactIndexSource = await readUiReactIndexSource(pagesDir)
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(await buildLlmsTxt(pagesDir, entries, uiReactIndexSource))
          return
        }

        if (!url.endsWith('.md')) {
          next()
          return
        }

        const entries = await readEntries(pagesDir)
        const slug = slugForMarkdownRequest(url, entries)
        if (!slug) {
          next()
          return
        }

        const entry = entries.find(candidate => candidate.slug === slug)
        if (!entry) {
          next()
          return
        }
        const uiReactIndexSource = await readUiReactIndexSource(pagesDir)
        const source = await readEntryMarkdown(pagesDir, entry, uiReactIndexSource)
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
        res.end(`${source}\n`)
      })
    },

    async generateBundle() {
      const entries = await readEntries(pagesDir)
      const uiReactIndexSource = await readUiReactIndexSource(pagesDir)

      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source: await buildLlmsTxt(pagesDir, entries, uiReactIndexSource),
      })

      for (const entry of entries) {
        const source = await readEntryMarkdown(pagesDir, entry, uiReactIndexSource)
        const fileName = markdownRoute(entry.route).slice(1)
        this.emitFile({ type: 'asset', fileName, source: `${source}\n` })
      }
    },
  }
}
