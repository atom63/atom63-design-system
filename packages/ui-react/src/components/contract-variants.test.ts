import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

/*
 * Contract guard. A contract's top-level `variants` axis tells people and agents
 * which `variant` values to pass (AGENTS.md rule 3), so the React component must
 * accept a `variant` prop. An axis the component draws some other way (from
 * context, or through differently named props) does not belong in `variants`.
 */

const componentsDir = dirname(fileURLToPath(import.meta.url))
const contractsDir = join(
  componentsDir,
  '..',
  '..',
  '..',
  'ui-foundation',
  'contracts',
  'components'
)

const packagesDir = join(componentsDir, '..', '..', '..')

/** Every recipe binding under a package's src, by the component its recipe draws. */
const bindingDirs = new Map<string, string>()
const walk = (dir: string): void => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== 'dist') walk(path)
    } else if (entry.name.endsWith('.binding.json')) {
      const binding = JSON.parse(readFileSync(path, 'utf8')) as { recipe?: string; source?: string }
      const slug = /components\/([^/]+)\/recipe\.json$/.exec(binding.recipe ?? '')?.[1]
      // A binding names the module that renders the component when it is not the .tsx beside it
      // (the prose recipe's root is MDXContentProvider's article).
      const source = binding.source
        ? join(dirname(path), binding.source)
        : path.replace(/\.binding\.json$/, '.tsx')
      if (slug) bindingDirs.set(slug, source)
    }
  }
}
for (const pkg of ['ui-react', 'mdx', 'widgets', 'inform']) walk(join(packagesDir, pkg, 'src'))

/** The component's source: ui-react's components/<slug>/<slug>.tsx, or the module its binding names elsewhere. */
const sourceOf = (slug: string): string => {
  const own = join(componentsDir, slug, `${slug}.tsx`)
  const bound = bindingDirs.get(slug)
  return existsSync(own) || !bound ? own : bound
}

const withVariants = readdirSync(contractsDir)
  .filter(file => file.endsWith('.json'))
  .map(file => JSON.parse(readFileSync(join(contractsDir, file), 'utf8')))
  .filter(source => source.contract?.variants)
  .map(source => source.component as string)

describe('contract variants', () => {
  it('finds contracts with a variants axis', () => {
    expect(withVariants.length).toBeGreaterThan(0)
  })

  it.each(withVariants)('%s accepts the variant prop its contract lists', slug => {
    const source = sourceOf(slug)
    expect(existsSync(source), `${source} is missing`).toBe(true)
    expect(readFileSync(source, 'utf8')).toMatch(/\bvariant\??:/)
  })
})
