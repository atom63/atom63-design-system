import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'tsup'

const publicEntries = [
  'src/index.ts',
  'src/calendar/index.ts',
  'src/chart/index.ts',
  'src/desktop/index.ts',
  'src/inform/index.ts',
  'src/inform/react/index.ts',
  'src/inform/surfaces/index.ts',
  'src/inform/updates/index.ts',
  'src/inform/vite/index.ts',
  'src/layout/index.ts',
  'src/media/index.ts',
  'src/media/media-lightbox/parts/index.ts',
  'src/preview/index.ts',
  'src/theme/index.ts',
  'src/theme/appearance/appearance-menu.tsx',
  'src/widgets/index.ts',
  'src/widgets/primitives/index.ts',
  'src/widgets/runtime/index.ts',
  'src/widgets/state/index.ts',
]

// Every module the root barrel re-exports becomes its own build entry, so the
// built root is a list of re-exports over per-component files. A consumer's
// bundler then drops whole files it does not use (`sideEffects` lists only CSS)
// instead of keeping one module whose imports (sonner, input-otp, Base UI) and
// top-level calls it cannot prove unused. The layout barrels get the same split
// so their `'use client'` modules (Container, Page, the grid chrome) land in
// files of their own, apart from the server-safe ones (Section, max-width).
// The theme barrel is split too, so an app that imports `createThemeProvider`
// at startup can load the appearance panel later, in a chunk of its own.
// The desktop, inform and widget barrels are split for both reasons: hooks and
// components beside plain functions a server or a build script calls.
const barrelModuleEntries = barrel =>
  [...readFileSync(barrel, 'utf8').matchAll(/from '(\.\.?\/[^']+)'/g)].map(([, specifier]) => {
    const base = path.posix.join(path.posix.dirname(barrel), specifier)
    const file = [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find(
      existsSync
    )
    if (!file) throw new Error(`Cannot resolve ${specifier} from ${barrel}`)
    return file
  })
const rootModuleEntries = [
  'src/index.ts',
  'src/layout/index.ts',
  'src/layout/grid/index.ts',
  'src/theme/index.ts',
  'src/desktop/index.ts',
  'src/inform/react/index.ts',
  'src/inform/surfaces/index.ts',
  'src/widgets/index.ts',
  'src/widgets/layout/index.ts',
  'src/widgets/primitives/index.ts',
  'src/widgets/runtime/index.ts',
  'src/widgets/state/index.ts',
].flatMap(barrelModuleEntries)

export default defineConfig({
  clean: true,
  dts: { entry: publicEntries },
  entry: [...new Set([...publicEntries, ...rootModuleEntries])],
  external: ['react', 'react-dom', 'motion', 'motion/react'],
  format: ['esm'],
  // Read by scripts/design-system/preserve-use-client.mjs, which deletes it.
  metafile: true,
  sourcemap: true,
  treeshake: true,
})
