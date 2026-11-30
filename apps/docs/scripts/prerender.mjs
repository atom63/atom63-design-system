// Puts each built page's markup into its HTML file, so the page reads before
// any script runs: for visitors on a slow connection, for crawlers and link
// previews, and for agents that fetch the page as text. Runs after
// `vite build` and the server build of src/entry-server.tsx; the client then
// hydrates the markup (src/main.tsx).
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(appRoot, 'dist')
const serverEntry = path.join(appRoot, 'dist-server/entry-server.js')

const EMPTY_ROOT = '<div id="root"></div>'

/** The built file for a route: `/` is index.html, `/start` is start.html. */
export function htmlFileFor(route) {
  return path.join(distDir, route === '/' ? 'index.html' : `${route.slice(1)}.html`)
}

// Styles React hoists (`<style data-precedence>`, `<link data-precedence>`). Rendering a
// part of the page rather than the whole document, React writes them ahead of the
// markup; they belong in the head, where the hydrating client looks for them.
const HOISTED =
  /^(?:<style\b[^>]*\bdata-precedence\b[^>]*>[\s\S]*?<\/style>|<link\b[^>]*\bdata-precedence\b[^>]*>)+/

/** The page shell with the route's markup in its root, marked with the route it renders. */
export function withPrerenderedRoot(html, route, markup) {
  if (!html.includes(EMPTY_ROOT)) {
    throw new Error(`${route}: no empty #root to fill (prerender runs once, on a fresh vite build)`)
  }
  const hoisted = HOISTED.exec(markup)?.[0] ?? ''
  const body = markup.slice(hoisted.length)
  const attribute = route.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  return html
    .replace('</head>', () => `${hoisted}</head>`)
    .replace(EMPTY_ROOT, () => `<div id="root" data-prerendered="${attribute}">${body}</div>`)
}

async function routes() {
  const sitemap = await fs.readFile(path.join(distDir, 'sitemap.xml'), 'utf8')
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname)
}

async function main() {
  const { render } = await import(pathToFileURL(serverEntry).href)
  const started = Date.now()
  const failures = []
  let count = 0
  for (const route of await routes()) {
    const file = htmlFileFor(route)
    try {
      const html = await fs.readFile(file, 'utf8')
      await fs.writeFile(file, withPrerenderedRoot(html, route, await render(route)))
      count += 1
    } catch (error) {
      failures.push(`${route}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  if (failures.length > 0) {
    console.error(`Prerender failed for ${failures.length} page(s):\n${failures.join('\n')}`)
    process.exitCode = 1
    return
  }
  console.log(`Prerendered ${count} pages in ${((Date.now() - started) / 1000).toFixed(1)}s`)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main()
}
