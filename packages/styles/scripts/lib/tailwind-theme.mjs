/**
 * Loads a Tailwind v4 entry stylesheet the way a consumer's build does, for tests: `tailwindcss`
 * and `@atom63/styles/*` resolve through the package exports, relative imports from the
 * importing file. Returns the compiler (`build(candidates)`) and the design system (its theme).
 */
import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { __unstable__loadDesignSystem, compile } from 'tailwindcss'

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const exportsMap = JSON.parse(
  await readFile(path.join(packageRoot, 'package.json'), 'utf8')
).exports
const require = createRequire(import.meta.url)
const tailwindRoot = path.dirname(require.resolve('tailwindcss/package.json'))

function resolveImport(id, base) {
  if (id === 'tailwindcss') return path.join(tailwindRoot, 'index.css')
  if (id.startsWith('tailwindcss/')) return path.join(tailwindRoot, id.slice('tailwindcss/'.length))
  if (id === '@atom63/styles' || id.startsWith('@atom63/styles/')) {
    const target = exportsMap[`.${id.slice('@atom63/styles'.length)}`]
    if (typeof target !== 'string') throw new Error(`@atom63/styles does not export ${id}`)
    return path.join(packageRoot, target)
  }
  if (id.startsWith('.') || path.isAbsolute(id)) return path.resolve(base, id)
  // Another package (tw-animate-css): its `main` stylesheet, from the styles package.
  const directory = path.join(packageRoot, 'node_modules', id)
  return path.join(
    directory,
    JSON.parse(readFileSync(path.join(directory, 'package.json'), 'utf8')).main
  )
}

const options = {
  base: packageRoot,
  async loadStylesheet(id, base) {
    const file = resolveImport(id, base)
    return { path: file, base: path.dirname(file), content: await readFile(file, 'utf8') }
  },
}

/** `@import`s the given entries after `tailwindcss`, as a consumer's stylesheet does. */
export async function loadTailwind(entries) {
  const css = ['tailwindcss', ...entries].map(entry => `@import '${entry}';`).join('\n')
  const [compiler, design] = await Promise.all([
    compile(css, options),
    __unstable__loadDesignSystem(css, options),
  ])
  return { compiler, design }
}

/** Whether Tailwind generates any CSS for the class. */
export function generates({ design }, candidate) {
  return design.candidatesToCss([candidate])[0] !== null
}
