import fs from 'node:fs/promises'
import path from 'node:path'
import type { Plugin, ViteDevServer } from 'vite'

/**
 * Per component, the recipe tokens a reader can inspect on a rendered part.
 * Read at build time from the recipes and the token manifest, so the large
 * token file never reaches the browser.
 */

const TOKENS_VIRTUAL_ID = 'virtual:atom63-component-tokens'
const TOKENS_RESOLVED_ID = `\0${TOKENS_VIRTUAL_ID}`

const TOKEN_MANIFEST = 'packages/styles/generated/atom63.tokens.json'
const COMPONENTS_DIR = 'packages/ui-react/src/components'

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

/**
 * The computed-style property family a token can be matched against when a
 * reader inspects a rendered part: colours against background, text and
 * border colours, radii against the corner radius, and so on.
 */
export type InspectKind =
  | 'color'
  | 'font-family'
  | 'font-size'
  | 'font-weight'
  | 'line-height'
  | 'radius'
  | 'shadow'
  | 'size'

export type ComponentTokens = {
  /** Per component, the `--a63-*` tokens its recipe reads, in first-use order. */
  components: Record<string, string[]>
  /** The public tokens, matched when a part is painted by utilities rather than its recipe. */
  public: string[]
  kinds: Record<string, InspectKind>
}

type TokenManifest = {
  entries: { cssVar: string; type: string }[]
  publicTier: Record<string, unknown>
}

export function inspectKind(token: string, type: string): InspectKind | null {
  switch (type) {
    case 'color':
      return 'color'
    case 'radius':
      return 'radius'
    case 'shadow':
      return 'shadow'
    case 'dimension':
      return 'size'
    case 'typography':
      for (const kind of ['font-size', 'font-weight', 'font-family', 'line-height'] as const) {
        if (token.includes(kind)) {
          return kind
        }
      }
      return null
    default:
      return null
  }
}

export async function readComponentTokens(workspaceRoot: string): Promise<ComponentTokens> {
  const [manifestSource, entries] = await Promise.all([
    fs.readFile(path.join(workspaceRoot, TOKEN_MANIFEST), 'utf8'),
    fs.readdir(path.join(workspaceRoot, COMPONENTS_DIR), { withFileTypes: true }),
  ])
  const manifest = JSON.parse(manifestSource) as TokenManifest
  const types = new Map<string, string>()
  for (const entry of manifest.entries) {
    if (!types.has(entry.cssVar)) {
      types.set(entry.cssVar, entry.type)
    }
  }

  const kinds: Record<string, InspectKind> = {}
  const keep = (token: string) => {
    const kind = inspectKind(token, types.get(token) ?? '')
    if (kind) {
      kinds[token] = kind
    }
    return kind !== null
  }

  const slugs = entries
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort()
  const components: Record<string, string[]> = {}
  for (const slug of slugs) {
    const tokens = recipeTokens(await readRecipe(workspaceRoot, slug)).filter(keep)
    if (tokens.length > 0) {
      components[slug] = tokens
    }
  }

  return {
    components,
    kinds,
    public: Object.keys(manifest.publicTier).filter(
      token => token.startsWith('--a63-') && keep(token)
    ),
  }
}

function isSource(workspaceRoot: string, file: string): boolean {
  const relative = path.relative(workspaceRoot, file).split(path.sep).join('/')
  return (
    relative === TOKEN_MANIFEST ||
    (relative.startsWith(`${COMPONENTS_DIR}/`) && relative.endsWith('.css'))
  )
}

function invalidate(server: ViteDevServer) {
  for (const id of [TOKENS_RESOLVED_ID]) {
    const module = server.moduleGraph.getModuleById(id)
    if (module) {
      server.moduleGraph.invalidateModule(module)
    }
  }
  server.ws.send({ type: 'full-reload' })
}

export function componentPlatformsPlugin(workspaceRoot: string): Plugin {
  return {
    name: 'design-system-component-platforms',

    resolveId(id) {
      if (id === TOKENS_VIRTUAL_ID) return TOKENS_RESOLVED_ID
      return null
    },

    async load(id) {
      if (id === TOKENS_RESOLVED_ID) {
        return `export default ${JSON.stringify(await readComponentTokens(workspaceRoot))}\n`
      }
      return null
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
