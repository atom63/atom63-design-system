/**
 * Files that belong to the source tree, not to what a consumer installs: stories, tests, a
 * recipe's `<name>.binding.json` (read only by the generator), and a `<name>.native.css` packed
 * beside a `<name>.css` that does not import it. That stylesheet was generated with the native
 * rules written into it, so the native file is a second copy no consumer loads. A native file
 * its sibling imports (@atom63/styles' contracts and themes) or one with no sibling (the sources
 * @atom63/design ships) passes. `check:package-correctness` fails a tarball that holds one.
 */
const SOURCE_ONLY = [
  { pattern: /\.binding\.json$/, reason: 'read only by the recipe generator' },
  { pattern: /\.stories\.[cm]?[jt]sx?$/, reason: 'a Storybook story' },
  { pattern: /\.test\.[cm]?[jt]sx?$/, reason: 'a test' },
]

const NATIVE = /\.native\.css$/
const CSS_IMPORT = /@import\s+(?:url\()?\s*['"]([^'"]+)['"]/g

/**
 * @param {string[]} paths the file paths `npm pack --dry-run --json` lists
 * @param {(path: string) => string} read the text of a packed file
 * @returns {{ path: string, reason: string }[]}
 */
export function sourceOnlyFiles(paths, read) {
  const packed = new Set(paths)
  const imported = new Set()
  for (const path of paths.filter(path => path.endsWith('.css') && !NATIVE.test(path))) {
    const directory = path.slice(0, path.lastIndexOf('/') + 1)
    for (const [, target] of read(path).matchAll(CSS_IMPORT)) {
      if (target.startsWith('.'))
        imported.add(new URL(target, `file:///${directory}`).pathname.slice(1))
    }
  }
  return paths.flatMap(path => {
    if (NATIVE.test(path)) {
      const generated = path.replace(NATIVE, '.css')
      return packed.has(generated) && !imported.has(path)
        ? [{ path, reason: `a copy of the rules generated into ${generated.split('/').pop()}` }]
        : []
    }
    const match = SOURCE_ONLY.find(({ pattern }) => pattern.test(path))
    return match ? [{ path, reason: match.reason }] : []
  })
}
