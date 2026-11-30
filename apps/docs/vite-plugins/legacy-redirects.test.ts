import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { legacyRedirects } from '../src/lib/legacy-redirects'

const appRoot = process.cwd()
const vercelJsonPath = path.join(appRoot, 'vercel.json')
const authoredSlugs = fs
  .readdirSync(path.join(appRoot, 'src/pages'))
  .filter(file => file.endsWith('.mdx'))
  .map(file => file.slice(0, -4))

describe('legacy redirects', () => {
  it('vercel.json carries every redirect from the old addresses', () => {
    const expected = legacyRedirects(authoredSlugs)
    const config = JSON.parse(fs.readFileSync(vercelJsonPath, 'utf8')) as Record<string, unknown>

    if (process.env.UPDATE_REDIRECTS) {
      const { rewrites, ...rest } = config
      const updated = { ...rest, redirects: expected, rewrites }
      fs.writeFileSync(vercelJsonPath, `${JSON.stringify(updated, null, 2)}\n`)
      return
    }

    expect(
      config.redirects,
      'vercel.json is behind: run `UPDATE_REDIRECTS=1 pnpm --filter @atom63/docs exec vitest run legacy-redirects`'
    ).toEqual(expected)
  })

  it('maps old pages to their new addresses', () => {
    const bySource = new Map(legacyRedirects(authoredSlugs).map(r => [r.source, r.destination]))
    expect(bySource.get('/start')).toBe('/docs')
    expect(bySource.get('/start/start-installation')).toBe('/docs/installation')
    expect(bySource.get('/start/start-installation.md')).toBe('/docs/installation.md')
    expect(bySource.get('/foundations/foundation-personalization')).toBe('/docs/personalization')
    expect(bySource.get('/patterns/pattern-templates')).toBe('/blocks')
    expect(bySource.get('/themes/theme-builder')).toBe('/themes')
    expect(bySource.get('/themes')).toBeUndefined()
    expect(bySource.get('/themes/overview')).toBe('/docs/theming')
    expect(bySource.get('/components/component-overview')).toBe('/components')
    expect(bySource.get('/components/component-:slug')).toBe('/components/:slug')
    expect(bySource.get('/architecture/decision-roadmap')).toMatch(/^https:\/\/github\.com\//)
  })
})
