import fs from 'node:fs/promises'
import path from 'node:path'
import type { Plugin } from 'vite'
import { DOC_AREA_LABELS, isDocAreaId } from '../src/lib/doc-taxonomy'
import { site } from '../src/lib/site-meta'
import {
  firstParagraph,
  readEntries,
  readEntryMarkdown,
  readUiReactIndexSource,
  type DocEntry,
} from './llms-txt'
import { ogImagePng } from './og-image'

export type PageMeta = { description: string; title: string }

const VIRTUAL_ID = 'virtual:atom63-page-meta'
const RESOLVED_ID = `\0${VIRTUAL_ID}`
const DESCRIPTION_LENGTH = 160

/** Markdown inline syntax -> plain text, for a meta description. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Cut at a word boundary so a description never ends mid-word. */
export function clip(text: string, length = DESCRIPTION_LENGTH): string {
  if (text.length <= length) return text
  const cut = text.slice(0, length - 1)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

export function pageMetaFromMarkdown(markdown: string, fallbackTitle: string): PageMeta {
  const heading = /^#\s+(.+)$/m.exec(markdown)?.[1]
  const title = heading ? plainText(heading) : fallbackTitle
  const description = clip(plainText(firstParagraph(markdown))) || site.description
  return { description, title }
}

async function readPageMeta(pagesDir: string): Promise<Map<string, PageMeta>> {
  const entries = await readEntries(pagesDir)
  const uiReactIndexSource = await readUiReactIndexSource(pagesDir)
  const pairs = await Promise.all(
    entries.map(async (entry: DocEntry) => {
      const markdown = await readEntryMarkdown(pagesDir, entry, uiReactIndexSource)
      return [entry.route, pageMetaFromMarkdown(markdown, entry.label)] as const
    })
  )
  return new Map(pairs)
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

/** Where a page's social card is served: `/og/themes/theme-builder.png`. */
export function ogImagePath(route: string): string {
  return `/og${route}.png`
}

/** The docs area a route belongs to, as its label: `/components/…` is "Components". */
export function areaLabel(route: string): string | undefined {
  const area = route.split('/')[1]
  return isDocAreaId(area) ? DOC_AREA_LABELS[area] : undefined
}

/**
 * The built `index.html` with one page's title, description, URL, canonical
 * link and, for a docs page, its own social card.
 */
export function pageHtml(html: string, route: string, meta: PageMeta | null): string {
  const url = `${site.url}${route === '/' ? '' : route}`
  const title = meta ? `${meta.title} | ${site.name}` : site.name
  const description = meta?.description ?? site.description
  const set = (source: string, pattern: RegExp, value: string) =>
    source.replace(pattern, (_match, before: string) => `${before}${escapeAttribute(value)}"`)

  let page = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttribute(title)}</title>`)
  page = set(page, /(<meta\s+name="description"\s+content=")[^"]*"/, description)
  page = set(page, /(<meta\s+property="og:url"\s+content=")[^"]*"/, url)
  page = set(page, /(<meta\s+property="og:title"\s+content=")[^"]*"/, title)
  page = set(page, /(<meta\s+property="og:description"\s+content=")[^"]*"/, description)
  page = set(page, /(<meta\s+property="og:image:alt"\s+content=")[^"]*"/, title)
  page = set(page, /(<meta\s+name="twitter:title"\s+content=")[^"]*"/, title)
  page = set(page, /(<meta\s+name="twitter:description"\s+content=")[^"]*"/, description)
  if (meta) {
    const image = `${site.url}${ogImagePath(route)}`
    page = set(page, /(<meta\s+property="og:image"\s+content=")[^"]*"/, image)
    page = set(page, /(<meta\s+name="twitter:image"\s+content=")[^"]*"/, image)
  }
  return page.replace('</head>', `    <link rel="canonical" href="${url}" />\n  </head>`)
}

export function sitemapXml(routes: readonly string[]): string {
  const urls = routes
    .map(route => `  <url><loc>${site.url}${route === '/' ? '/' : route}</loc></url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function robotsTxt(): string {
  return `User-agent: *\nAllow: /\nDisallow: /preview/\n\nSitemap: ${site.url}/sitemap.xml\n`
}

/**
 * Gives every docs page its own title, description and canonical URL: a
 * `virtual:atom63-page-meta` module the client applies on navigation, and,
 * in the build, one HTML file per route (`/themes/theme-builder.html`, served
 * as `/themes/theme-builder`) whose head already carries them, so link
 * previews and crawlers see the page rather than the site. Each docs page
 * also gets a social card (`/og/<route>.png`) with its area, title and
 * description; the landing page keeps the brand card. Also writes
 * `sitemap.xml` and `robots.txt`.
 */
export function pageMetaPlugin(appRoot: string): Plugin {
  const pagesDir = path.join(appRoot, 'src/pages')
  let outDir = path.join(appRoot, 'dist')

  return {
    name: 'design-system-page-meta',

    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },

    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null
    },

    async load(id) {
      if (id !== RESOLVED_ID) return null
      const meta = await readPageMeta(pagesDir)
      return `export default ${JSON.stringify(Object.fromEntries(meta))}\n`
    },

    async generateBundle() {
      const meta = await readPageMeta(pagesDir)
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: sitemapXml(['/', ...meta.keys()]),
      })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() })
    },

    async closeBundle() {
      const indexPath = path.join(outDir, 'index.html')
      const html = await fs.readFile(indexPath, 'utf8').catch(() => null)
      if (!html) return
      const meta = await readPageMeta(pagesDir)
      await fs.writeFile(indexPath, pageHtml(html, '/', null))
      await Promise.all(
        [...meta].map(async ([route, pageMeta]) => {
          const file = path.join(outDir, `${route.slice(1)}.html`)
          await fs.mkdir(path.dirname(file), { recursive: true })
          await fs.writeFile(file, pageHtml(html, route, pageMeta))
        })
      )
      // One card at a time: each render holds a full-size bitmap in memory.
      for (const [route, pageMeta] of meta) {
        const file = path.join(outDir, ogImagePath(route).slice(1))
        await fs.mkdir(path.dirname(file), { recursive: true })
        await fs.writeFile(
          file,
          await ogImagePng(appRoot, { eyebrow: areaLabel(route), ...pageMeta })
        )
      }
    },
  }
}
