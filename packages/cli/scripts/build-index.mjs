/**
 * Builds the agent index: one JSON file that holds every answer the `atom63`
 * CLI and MCP server give, so a query needs no repo, network or build.
 *
 * It reads the same sources the packages and the docs site are built from.
 * The docs site's own TypeScript helpers (catalog, component docs, contract
 * docs, llms Markdown) load through a Vite SSR server with the
 * `@atom63/source` condition, so the docs pages and the index share one
 * implementation and nothing needs a prebuilt dist.
 *
 * Usage: node packages/cli/scripts/build-index.mjs [--check]
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { createServer, defaultServerConditions } from 'vite'

import { publishedPackageDirs } from '../../../scripts/design-system/published-packages.mjs'
import {
  importSpecifiers,
  parseTemplateMetadata,
} from '../../../scripts/design-system/lib/templates-check.mjs'

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const root = path.resolve(packageRoot, '../..')
const indexPath = path.join(packageRoot, 'generated/agent-index.json')
const read = relative => readFileSync(path.join(root, relative), 'utf8')

/**
 * The docs page for each published JavaScript entry point. The build fails on
 * an entry that is missing here, so a new entry point cannot ship without a
 * page an agent can read.
 */
const entryDocs = {
  '@atom63/ui-foundation': 'component-contract',
  '@atom63/ui-react': 'component-overview',
  '@atom63/ui-react/calendar': 'component-overview',
  '@atom63/ui-react/chart': 'component-overview',
  '@atom63/ui-react/layout': 'pattern-layout',
  '@atom63/ui-react/media': 'pattern-media',
  '@atom63/ui-react/media/lightbox': 'pattern-lightbox',
  '@atom63/ui-react/preview': 'architecture-preview-exports',
  '@atom63/ui-react/theme': 'architecture-appearance-ui',
  '@atom63/ui-react/theme/appearance-menu': 'architecture-appearance-ui',
  '@atom63/mdx': 'pattern-mdx',
  '@atom63/mdx/blocks': 'pattern-mdx-blocks',
  '@atom63/mdx/blocks/credits-block': 'pattern-mdx-blocks',
  '@atom63/mdx/blocks/media-caption': 'pattern-mdx-blocks',
  '@atom63/mdx/article': 'pattern-mdx',
  '@atom63/mdx/editor': 'pattern-mdx',
  '@atom63/mdx/lightbox': 'pattern-mdx',
  '@atom63/mdx/runtime': 'pattern-mdx',
  '@atom63/mdx/primitives': 'pattern-mdx',
  '@atom63/ui-react/inform': 'pattern-inform',
  '@atom63/ui-react/inform/react': 'pattern-inform',
  '@atom63/ui-react/inform/surfaces': 'pattern-inform',
  '@atom63/ui-react/inform/updates': 'pattern-inform',
  '@atom63/ui-react/inform/vite': 'pattern-inform',
  '@atom63/agent': 'pattern-agent',
  '@atom63/agent/page-controls': 'pattern-agent',
  '@atom63/agent/react': 'pattern-agent',
  '@atom63/ui-react/desktop': 'pattern-desktop',
  '@atom63/ui-react/widgets': 'pattern-widgets',
  '@atom63/ui-react/widgets/primitives': 'pattern-widgets',
  '@atom63/ui-react/widgets/state': 'pattern-widgets',
  '@atom63/ui-react/widgets/runtime': 'pattern-widgets',
}

const conditions = ['@atom63/source', ...defaultServerConditions]
const server = await createServer({
  appType: 'custom',
  configFile: false,
  logLevel: 'silent',
  optimizeDeps: { include: [], noDiscovery: true },
  root,
  server: { hmr: false, middlewareMode: true, watch: null },
  ssr: { noExternal: [/^@atom63\//], resolve: { conditions, externalConditions: conditions } },
})

let index
try {
  const load = relative => server.ssrLoadModule(path.join(root, relative))
  const catalog = await load('apps/docs/src/lib/component-catalog.ts')
  const componentDocs = await load('apps/docs/src/lib/component-docs.ts')
  const contracts = await load('apps/docs/src/lib/component-contract.ts')
  const llms = await load('apps/docs/vite-plugins/llms-txt.ts')

  // The root, `./calendar`, `./chart` and `./layout` entries together export every component family.
  const uiReactIndexSource = [
    read('packages/ui-react/src/index.ts'),
    read('packages/ui-react/src/calendar/index.ts'),
    read('packages/ui-react/src/chart/index.ts'),
    read('packages/ui-react/src/layout/index.ts'),
  ].join('\n')
  const pagesDir = path.join(root, 'apps/docs/src/pages')

  // Every exported or catalogued component has a contract: the index never publishes `contract: null`.
  const exportedSlugs = [...uiReactIndexSource.matchAll(/from '\.\.?\/components\/([a-z0-9-]+)'/g)]
  const withoutContract = [
    ...new Set([
      ...exportedSlugs.map(match => match[1]),
      ...catalog.componentCatalogItems.map(item => item.slug),
    ]),
  ].filter(slug => !contracts.getComponentContractDoc(slug))
  if (withoutContract.length > 0) {
    throw new Error(
      `No contract for ${withoutContract.join(', ')}. Add a \`contract\` block to packages/design/components/<name>/component.json and run \`pnpm --filter @atom63/ui-foundation generate:contracts\`.`
    )
  }

  const components = catalog.componentCatalogItems.map(item => {
    const doc = componentDocs.getComponentDoc(item.slug)
    const group = catalog.componentCatalogGroupForSlug(item.slug)
    const storyPath = `packages/ui-react/src/components/${item.slug}/${item.slug}.stories.tsx`
    const storySource = existsSync(path.join(root, storyPath)) ? read(storyPath) : null
    return {
      axisGuidance: item.axisGuidance ?? null,
      contract: contracts.getComponentContractDoc(item.slug),
      exports: componentDocs.componentExportSurface(item.slug, uiReactIndexSource),
      group: group ? { id: group.id, title: group.title } : null,
      guidance: [...doc.guidance],
      importPath: item.importPath,
      label: doc.label,
      markdown: componentDocs.componentDocMarkdown(item.slug, uiReactIndexSource),
      related: [...item.relatedSlugs],
      route: catalog.componentDocPath(item.slug),
      slug: item.slug,
      status: item.status,
      stories: storySource
        ? { file: storyPath, names: storyNames(storySource), source: storySource }
        : null,
      summary: item.summary,
      usage: item.usage,
      usageExports: [...item.usageExports],
      whenNot: item.whenNot.map(row => ({ ...row })),
    }
  })

  const docs = []
  for (const entry of await llms.readEntries(pagesDir)) {
    // Component pages are in `components`. The changelog changes with every
    // release, which would make the index stale after each version bump.
    if (entry.componentSlug || entry.slug === 'architecture-changelog') continue
    docs.push({
      area: entry.area,
      label: entry.label,
      markdown: await llms.readEntryMarkdown(pagesDir, entry, uiReactIndexSource),
      route: entry.route,
      slug: entry.slug,
    })
  }

  const web = []
  for (const dir of publishedPackageDirs) {
    const manifest = JSON.parse(read(`${dir}/package.json`))
    for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
      // JavaScript entries name their source; CSS and JSON entries are files.
      const source = typeof target === 'object' ? target['@atom63/source'] : null
      if (!source) continue
      const module = manifest.name + subpath.slice(1)
      const page = entryDocs[module]
      if (!page || !docs.some(doc => doc.slug === page)) {
        throw new Error(
          `${module} has no docs page: add one and map it in entryDocs (packages/cli/scripts/build-index.mjs).`
        )
      }
      const exported = await load(path.posix.join(dir, source))
      const values = Object.keys(exported).sort()
      const markdown = docs.find(doc => doc.slug === page).markdown
      const sections = Object.fromEntries(
        values.flatMap(value => {
          const section = docsSection(markdown, value)
          return section ? [[value, section]] : []
        })
      )
      web.push({ module, docs: page, values, sections })
    }
  }

  index = {
    schemaVersion: 1,
    generatedBy: 'packages/cli/scripts/build-index.mjs',
    api: { web },
    components,
    docs: docs.sort((left, right) => left.slug.localeCompare(right.slug)),
    templates: templates(components),
    tokens: tokens(),
  }
} finally {
  await server.close()
}

/**
 * The section of a docs page headed with an export's name (`### KeyIdea`), up
 * to the next heading at its level or above, so `atom63 api KeyIdea` can print
 * what the page says about it.
 */
function docsSection(markdown, name) {
  const lines = markdown.split('\n')
  const start = lines.findIndex(line => line === `## ${name}` || line === `### ${name}`)
  if (start < 0) return null
  const level = lines[start].indexOf(' ')
  let fenced = false
  let end = start + 1
  for (; end < lines.length; end++) {
    if (/^(`{3,}|~{3,})/.test(lines[end])) fenced = !fenced
    const heading = !fenced && /^(#{1,6}) /.exec(lines[end])
    if (heading && heading[1].length <= level) break
  }
  return lines
    .slice(start + 1, end)
    .join('\n')
    .trim()
}

/** Story export names in declaration order: `export const Sizes: Story = …`. */
function storyNames(source) {
  return [...source.matchAll(/^export const ([A-Z]\w*)\s*:\s*Story\b/gm)].map(match => match[1])
}

/** Names imported from a module: `import { A, type B, C as D } from 'x'` → A, C. */
function namedImports(source, specifier) {
  const names = []
  const pattern = new RegExp(`import\\s*\\{([^}]*)\\}\\s*from\\s*'${specifier}'`, 'g')
  for (const match of source.matchAll(pattern)) {
    for (const part of match[1].split(',')) {
      const name = part.trim()
      if (name && !name.startsWith('type ')) names.push(name.split(/\s+as\s+/)[0])
    }
  }
  return names
}

/** The package a specifier names: `@atom63/ui-react/layout` → `@atom63/ui-react`. */
function packageName(specifier) {
  const parts = specifier.split('/')
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
}

/**
 * Page and block templates from packages/templates, pages first. The files
 * are the template's folder without its stories; `componentsUsed` is derived
 * from the design system imports, so it cannot drift from the source.
 */
function templates(components) {
  const srcDir = path.join(root, 'packages/templates/src')
  const slugByExport = new Map(
    components.flatMap(component => component.exports.values.map(name => [name, component.slug]))
  )
  const entries = []
  for (const [dir, kind] of [
    ['pages', 'page'],
    ['blocks', 'block'],
  ]) {
    for (const id of readdirSync(path.join(srcDir, dir)).sort()) {
      const folder = path.join(srcDir, dir, id)
      const files = readdirSync(folder)
        .filter(name => /\.(ts|tsx)$/.test(name) && !/\.(stories|test)\.tsx?$/.test(name))
        .sort()
        .map(name => ({
          path: `${dir}/${id}/${name}`,
          source: readFileSync(path.join(folder, name), 'utf8'),
        }))
      // A relative import outside the folder that is not a block (a block is
      // copied as its own entry) is copied with the template: for example the
      // dashboard's sample rows from pages/list-page/list-page-data.ts.
      for (let position = 0; position < files.length; position++) {
        for (const specifier of importSpecifiers(files[position].source)) {
          if (!specifier.startsWith('.')) continue
          const target = path.posix.join(path.posix.dirname(files[position].path), specifier)
          if (target.startsWith('blocks/') || target.startsWith(`${dir}/${id}/`)) continue
          const file = ['.ts', '.tsx']
            .map(extension => target + extension)
            .find(candidate => existsSync(path.join(srcDir, candidate)))
          if (!file)
            throw new Error(`${files[position].path} imports ${specifier}, which does not exist`)
          if (files.some(known => known.path === file)) continue
          files.push({ path: file, source: readFileSync(path.join(srcDir, file), 'utf8') })
        }
      }
      const main = files.find(file => file.path.endsWith(`/${id}.tsx`))
      const metadata = parseTemplateMetadata(main.source)
      const sources = files.map(file => file.source)
      const imported = sources.flatMap(source => [
        ...namedImports(source, '@atom63/ui-react'),
        ...namedImports(source, '@atom63/ui-react/layout'),
      ])
      const specifiers = sources.flatMap(importSpecifiers)
      entries.push({
        id,
        kind,
        title: metadata.title,
        description: metadata.description,
        category: metadata.category,
        tags: [...metadata.tags],
        readiness: metadata.readiness,
        componentsUsed: [...new Set(imported.map(name => slugByExport.get(name) ?? name))].sort(),
        blocksUsed: [
          ...new Set(
            specifiers
              .filter(specifier => specifier.startsWith('.'))
              .map(specifier => path.posix.join(dir, id, specifier))
              .flatMap(target => target.match(/^blocks\/([^/]+)\//)?.[1] ?? [])
              .filter(block => block !== id)
          ),
        ].sort(),
        packages: [
          ...new Set(specifiers.filter(specifier => !specifier.startsWith('.')).map(packageName)),
        ].sort(),
        files,
      })
    }
  }
  return entries
}

/**
 * One record per CSS variable, with every context it is defined in (mode,
 * theme, brand scopes).
 */
function tokens() {
  const manifest = JSON.parse(read('packages/styles/generated/atom63.tokens.json'))
  const publicTier = manifest.publicTier ?? {}
  const byVar = new Map()
  for (const entry of manifest.entries) {
    const tier = publicTier[entry.cssVar]
    const token = byVar.get(entry.cssVar) ?? {
      cssVar: entry.cssVar,
      layer: entry.layer,
      tier: entry.tier,
      lifecycle: entry.lifecycle,
      ...(tier
        ? {
            group: tier.group,
            ...(tier.role ? { role: tier.role } : {}),
            description: tier.description,
            ...(tier.readOnly ? { readOnly: true } : {}),
          }
        : {}),
      type: entry.type,
      values: [],
    }
    token.values.push({ scope: entry.scope ?? ':root', value: entry.value })
    byVar.set(entry.cssVar, token)
  }
  return [...byVar.values()].sort((left, right) => left.cssVar.localeCompare(right.cssVar))
}

const output = `${JSON.stringify(index, null, 1)}\n`

if (process.argv.includes('--check')) {
  const current = existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : ''
  if (current !== output) {
    process.stderr.write(
      'The agent index is stale. Run `pnpm --filter @atom63/cli generate:index` and commit it.\n'
    )
    process.exit(1)
  }
  process.stdout.write('Agent index is current.\n')
} else {
  writeFileSync(indexPath, output)
  process.stdout.write(
    `Wrote ${path.relative(root, indexPath)}: ${index.components.length} components, ${index.docs.length} docs pages, ${index.templates.length} templates, ${index.api.web.length} entry points, ${index.tokens.length} tokens.\n`
  )
}
