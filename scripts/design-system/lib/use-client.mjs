/**
 * Keep `'use client'` through the build. esbuild bundles each package's source
 * modules into entry files and shared chunks and drops module directives on
 * the way, so a React Server Components bundler sees no client boundary.
 *
 * From esbuild's metafile, an output file gets the directive when it holds a
 * source module that starts with `'use client'` (or is the entry of one) and
 * every other source module in it is a client module too or a re-export
 * barrel. An output that also holds a server-safe module (one that is neither)
 * stays unmarked, because marking it would turn that module's exports into
 * client references on the server. Such modules must be declared in
 * `serverSafe`; any other mix is a failure, so a new client module cannot lose
 * its directive silently.
 *
 * A module without the directive that only client modules import (directly or
 * through other such modules) counts as client: no server code can reach it
 * except through a client boundary, so it may share a marked file. That covers
 * private data a client component reads, such as its generated motion values.
 */

// Modules without the directive that share a built file with client modules.
// The file stays unmarked so their exports (DEFAULT_MEDIA_LIGHTBOX_LABELS,
// isVideoSrc, THEME_OPTIONS, …) keep working in a server component; the client
// modules beside them get no boundary there. Today that is the media and
// lightbox internals and the theme entry.
export const serverSafeByPackage = {
  '@atom63/ui-react': [
    'src/lib/component-motion/image.generated.ts',
    'src/lib/component-motion/media-lightbox.generated.ts',
    'src/media/media-lightbox/direction.ts',
    'src/media/media-lightbox/labels.ts',
    'src/media/media-lightbox/motion.ts',
    'src/media/media-lightbox/origin-morph.ts',
    'src/media/media-lightbox/reveal-origin.ts',
    'src/media/media-lightbox/scroll-lock.ts',
    'src/media/media-lightbox/slide-media.tsx',
    'src/media/media-lightbox/timing.ts',
    'src/media/media-lightbox/track-physics.ts',
    'src/media/media-lightbox/use-media-aspect.ts',
    'src/media/media-lightbox/use-media-lightbox.ts',
    'src/media/media-lightbox/use-media-zoom.ts',
    'src/media/media-lightbox/use-min-width.ts',
    'src/media/media-lightbox/use-pull-to-dismiss.ts',
    'src/media/media-lightbox/velocity.ts',
    'src/media/media-lightbox/view-transition.ts',
    'src/media/media-lightbox/wheel-momentum.ts',
    'src/media/video-manager-context.tsx',
    'src/media/video-modal.tsx',
    'src/media/video-thumbnail.tsx',
    'src/media/video.tsx',
    'src/theme/appearance/appearance-section.tsx',
    'src/theme/core/apply-personalization.ts',
    'src/theme/core/auto-contrast.ts',
    'src/theme/core/auto-primary.ts',
    'src/theme/core/options.ts',
    'src/theme/core/parse-personalization.ts',
    'src/theme/providers/create-personalization-controller.tsx',
    'src/theme/providers/create-theme-provider.tsx',
  ],
  '@atom63/mdx': [],
}

const DIRECTIVE = /^(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n)*['"]use client['"]/
const COMMENT = /\/\*[\s\S]*?\*\/|(^|[^:\\])\/\/[^\n]*/g
const REEXPORT =
  /export\s+(?:type\s+)?(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s+from\s+['"][^'"]+['"]\s*;?/g
const TYPE_IMPORT = /import\s+type\s+(?:\{[^}]*\}|\w+)\s+from\s+['"][^'"]+['"]\s*;?/g

/** Whether a source text starts with the `'use client'` directive. */
export const hasUseClient = text => DIRECTIVE.test(text)

/** Whether a source text only re-exports (a barrel) and runs no code of its own. */
export const isBarrel = text =>
  text.replace(COMMENT, '$1').replace(REEXPORT, '').replace(TYPE_IMPORT, '').trim() === ''

/**
 * @param {{ inputs?: Record<string, { imports?: { path: string }[] }>, outputs: Record<string, { inputs: Record<string, unknown>, entryPoint?: string }> }} metafile
 * @param {(file: string) => string} readSource source text by metafile input path
 * @param {{ serverSafe?: string[] }} [options]
 * @returns {{ mark: string[], unmarked: { output: string, client: string[], serverSafe: string[] }[], failures: string[] }}
 */
export function planUseClient(metafile, readSource, { serverSafe = [] } = {}) {
  const declared = new Set(serverSafe)
  const importers = new Map()
  for (const [file, { imports = [] }] of Object.entries(metafile.inputs ?? {}))
    for (const { path: imported } of imports) {
      if (!importers.has(imported)) importers.set(imported, [])
      importers.get(imported).push(file)
    }
  const entries = new Set(
    Object.values(metafile.outputs).flatMap(({ entryPoint }) => (entryPoint ? [entryPoint] : []))
  )
  const kinds = new Map()
  const ownKind = file => {
    if (!kinds.has(file)) {
      const text = readSource(file)
      kinds.set(file, hasUseClient(text) ? 'client' : isBarrel(text) ? 'barrel' : 'server')
    }
    return kinds.get(file)
  }
  // Only client modules import it, it is no entry a consumer can import directly, and it is
  // not declared server-safe (a declaration keeps a module server-side whoever imports it).
  const reached = new Map()
  const clientReached = (file, seen = new Set()) => {
    if (reached.has(file)) return reached.get(file)
    if (seen.has(file) || entries.has(file) || declared.has(file)) return false
    seen.add(file)
    const from = importers.get(file) ?? []
    const result =
      from.length > 0 &&
      from.every(
        importer =>
          ownKind(importer) === 'client' ||
          (ownKind(importer) === 'server' && clientReached(importer, seen))
      )
    reached.set(file, result)
    return result
  }
  const kind = file => {
    const own = ownKind(file)
    return own === 'server' && clientReached(file) ? 'client' : own
  }
  const mark = []
  const unmarked = []
  const failures = []
  for (const [output, { inputs, entryPoint }] of Object.entries(metafile.outputs)) {
    if (!output.endsWith('.js')) continue
    const sources = Object.keys(inputs).filter(file => !file.includes('node_modules'))
    const client = sources.filter(file => kind(file) === 'client')
    const server = sources.filter(file => kind(file) === 'server')
    const clientEntry = entryPoint && kind(entryPoint) === 'client'
    if (client.length === 0 && !clientEntry) continue
    if (server.length === 0) {
      mark.push(output)
      continue
    }
    unmarked.push({ output, client, serverSafe: server })
    const undeclared = server.filter(file => !declared.has(file))
    if (undeclared.length > 0) {
      failures.push(
        `${output} holds 'use client' modules (${client.join(', ')}) next to modules that are neither client nor declared server-safe: ${undeclared.join(', ')}`
      )
    }
  }
  for (const file of declared) {
    if (!kinds.has(file)) failures.push(`${file} is declared server-safe but is not in any output`)
    else if (kinds.get(file) !== 'server')
      failures.push(`${file} is declared server-safe but is ${kinds.get(file)}`)
  }
  return { mark, unmarked, failures }
}

/**
 * Prepend the directive to a built file and shift its source map by one line.
 * @param {string} code
 * @param {string | undefined} map the `.js.map` JSON, if any
 */
export function addDirective(code, map) {
  if (hasUseClient(code)) return { code, map }
  const shifted = map ? JSON.parse(map) : undefined
  if (shifted) shifted.mappings = `;${shifted.mappings}`
  return {
    code: `'use client';\n${code}`,
    map: shifted ? JSON.stringify(shifted) : undefined,
  }
}

// A call to a React hook: `useState(`, `React.useId(`, `useRef<T>(`, `use(`.
const HOOK_CALL = /(?<![\w$.]|function\s)(?:React\.)?use(?:[A-Z]\w*)?\s*(?:<[^>()]*>)?\s*\(/
const HOOK_DEFINITION = /(?:function\s+|(?:const|let)\s+)use[A-Z]\w*/g
const STRING = /(['"`])(?:\\.|(?!\1)[^\\\n])*\1/g

/**
 * Whether a `.tsx` source renders on the client but cannot say so: it calls a
 * React hook and does not start with `'use client'`. esbuild drops the
 * directive, and `planUseClient` restores it only from source, so such a
 * component ships without a client boundary and breaks when a server
 * component imports it.
 */
export function needsUseClient(text) {
  if (hasUseClient(text)) return false
  const code = text.replace(COMMENT, '$1').replace(STRING, '""').replace(HOOK_DEFINITION, '')
  return HOOK_CALL.test(code)
}
