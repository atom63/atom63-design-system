import fs from 'node:fs/promises'
import path from 'node:path'
import type { Plugin, ViteDevServer } from 'vite'

/**
 * Per component, what the other two renderers ship: the SwiftUI type and the
 * usage snippet the iOS catalog shows, and the Figma variables the web recipe
 * reads. Read at build time from the sources those renderers are generated
 * from, so the docs page cannot drift from them, and so the large token files
 * never reach the browser.
 */

export type FigmaVariableRef = {
  collection: string
  name: string
  token: string
}

export type ComponentSwiftUI = {
  parity: string
  renderer: string
  /** The iOS catalog's usage snippet, when the contract names a catalog item. */
  usage?: string
}

export type ComponentPlatform = {
  figma: {
    /** Tokens the recipe reads that are not Figma variables (string or contextual values). */
    unsynced: string[]
    variables: FigmaVariableRef[]
  }
  swiftUI?: ComponentSwiftUI
}

export type ComponentPlatforms = Record<string, ComponentPlatform>

type CrossRenderer = {
  catalogItem?: string
  parity: string
  swiftUIRenderer: string
}

type ContractIndex = {
  components: Record<string, { crossRenderer?: CrossRenderer }>
}

type FigmaSync = {
  collections: { name: string; variables: { name: string; token: string }[] }[]
}

const VIRTUAL_ID = 'virtual:atom63-component-platforms'
const RESOLVED_ID = `\0${VIRTUAL_ID}`

const CONTRACTS = 'packages/ui-foundation/generated/component-contracts.json'
const FIGMA_SYNC = 'packages/styles/generated/atom63.figma-sync.json'
const CATALOG_REGISTRY = 'examples/ios-demo/Atom63Demo/CatalogRegistry.swift'
const COMPONENTS_DIR = 'packages/ui-react/src/components'

function unescapeSwiftString(value: string): string {
  return value.replace(/\\(.)/g, (_match, char: string) => {
    if (char === 'n') return '\n'
    if (char === 't') return '\t'
    return char
  })
}

/** The `usage` snippets in the iOS catalog registry, keyed by catalog item. */
export function parseCatalogUsage(source: string): Record<string, string> {
  const start = source.indexOf('var usage: String {')
  if (start === -1) {
    return {}
  }
  const end = source.indexOf('\n  var ', start + 1)
  const block = source.slice(start, end === -1 ? undefined : end)
  const usage: Record<string, string> = {}
  for (const match of block.matchAll(/case \.(\w+):\s*"((?:[^"\\]|\\.)*)"/g)) {
    const [, item, literal] = match
    if (item && literal !== undefined) {
      usage[item] = unescapeSwiftString(literal)
    }
  }
  return usage
}

/** The public `--a63-*` tokens a recipe reads through `var()`, in first-use order. */
export function recipeTokens(css: string): string[] {
  const tokens = new Set<string>()
  for (const match of css.matchAll(/var\(\s*(--a63-[a-z0-9-]+)/g)) {
    if (match[1]) {
      tokens.add(match[1])
    }
  }
  return [...tokens]
}

async function readRecipe(workspaceRoot: string, slug: string): Promise<string> {
  try {
    return await fs.readFile(path.join(workspaceRoot, COMPONENTS_DIR, slug, `${slug}.css`), 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return ''
    }
    throw error
  }
}

export async function readComponentPlatforms(workspaceRoot: string): Promise<ComponentPlatforms> {
  const read = (file: string) => fs.readFile(path.join(workspaceRoot, file), 'utf8')
  const [contractsSource, figmaSource, catalogSource, entries] = await Promise.all([
    read(CONTRACTS),
    read(FIGMA_SYNC),
    read(CATALOG_REGISTRY),
    fs.readdir(path.join(workspaceRoot, COMPONENTS_DIR), { withFileTypes: true }),
  ])
  const contracts = (JSON.parse(contractsSource) as ContractIndex).components
  const figma = JSON.parse(figmaSource) as FigmaSync
  const usage = parseCatalogUsage(catalogSource)

  const variables = new Map<string, FigmaVariableRef>()
  for (const collection of figma.collections) {
    for (const variable of collection.variables) {
      if (!variables.has(variable.token)) {
        variables.set(variable.token, {
          collection: collection.name,
          name: variable.name,
          token: variable.token,
        })
      }
    }
  }

  const slugs = entries.filter(entry => entry.isDirectory()).map(entry => entry.name)
  const platforms = await Promise.all(
    slugs.map(async slug => {
      const tokens = recipeTokens(await readRecipe(workspaceRoot, slug))
      const shared = contracts[slug]?.crossRenderer
      const platform: ComponentPlatform = {
        figma: {
          unsynced: tokens.filter(token => !variables.has(token)),
          variables: tokens.flatMap(token => {
            const variable = variables.get(token)
            return variable ? [variable] : []
          }),
        },
      }
      if (shared) {
        const snippet = shared.catalogItem ? usage[shared.catalogItem] : undefined
        platform.swiftUI = {
          parity: shared.parity,
          renderer: shared.swiftUIRenderer,
          ...(snippet ? { usage: snippet } : {}),
        }
      }
      return [slug, platform] as const
    })
  )

  return Object.fromEntries(platforms.sort(([a], [b]) => a.localeCompare(b)))
}

function isSource(workspaceRoot: string, file: string): boolean {
  const relative = path.relative(workspaceRoot, file).split(path.sep).join('/')
  return (
    relative === CONTRACTS ||
    relative === FIGMA_SYNC ||
    relative === CATALOG_REGISTRY ||
    (relative.startsWith(`${COMPONENTS_DIR}/`) && relative.endsWith('.css'))
  )
}

function invalidate(server: ViteDevServer) {
  const module = server.moduleGraph.getModuleById(RESOLVED_ID)
  if (module) {
    server.moduleGraph.invalidateModule(module)
  }
  server.ws.send({ type: 'full-reload' })
}

export function componentPlatformsPlugin(workspaceRoot: string): Plugin {
  return {
    name: 'design-system-component-platforms',

    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null
    },

    async load(id) {
      if (id !== RESOLVED_ID) {
        return null
      }
      return `export default ${JSON.stringify(await readComponentPlatforms(workspaceRoot))}\n`
    },

    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        if (isSource(workspaceRoot, file)) {
          invalidate(server)
        }
      })
    },
  }
}
