import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

import {
  addToArchetype,
  appendRecipeImport,
  archetypeIds,
  catalogCategories,
  catalogSlugs,
  componentNames,
  foundationFamily,
  generateSteps,
  insertCatalogDefinition,
  insertCatalogGroupSlug,
  insertExportBlock,
  insertRecipeExport,
  reactFamily,
  specSource,
  parseWhenNot,
} from './ds-new.mjs'

describe('componentNames', () => {
  it('derives Pascal and camel names from a kebab-case slug', () => {
    assert.deepEqual(componentNames('stat-meter'), {
      slug: 'stat-meter',
      pascal: 'StatMeter',
      camel: 'statMeter',
    })
  })

  it('rejects names that are not kebab-case', () => {
    assert.throws(() => componentNames('StatMeter'), /kebab-case/)
    assert.throws(() => componentNames('stat_meter'), /kebab-case/)
  })
})

describe('insertExportBlock', () => {
  const index = `export { Badge } from './components/badge'
export type { BadgeProps } from './components/badge'
export { cn } from './lib/cn'
export { Kbd } from './components/kbd'
`
  it('inserts before the first family that sorts after the slug', () => {
    const next = insertExportBlock(
      index,
      'card',
      "export { Card } from './components/card'\n",
      reactFamily
    )
    assert.match(next, /badge'\nexport \{ cn \} from '\.\/lib\/cn'\nexport \{ Card \}/)
  })

  it('appends after the last family when the slug sorts last', () => {
    const next = insertExportBlock(
      index,
      'tabs',
      "export { Tabs } from './components/tabs'\n",
      reactFamily
    )
    assert.ok(
      next.endsWith(
        "export { Kbd } from './components/kbd'\nexport { Tabs } from './components/tabs'\n"
      )
    )
  })

  it('refuses a family that already exists', () => {
    assert.throws(() => insertExportBlock(index, 'kbd', '', reactFamily), /already exist/)
  })

  it('recognises foundation contract paths', () => {
    assert.equal(foundationFamily('./components/kbd/kbd-contract'), 'kbd')
    assert.equal(foundationFamily('./visual-archetypes'), null)
  })
})

describe('insertRecipeExport', () => {
  it('adds the recipe subpath in order among the recipes', () => {
    const pkg = JSON.stringify({
      exports: {
        '.': './src/index.ts',
        './recipes/badge.css': 'b',
        './recipes/kbd.css': 'k',
        './theme': './src/theme.ts',
      },
    })
    assert.deepEqual(Object.keys(JSON.parse(insertRecipeExport(pkg, 'card')).exports), [
      '.',
      './recipes/badge.css',
      './recipes/card.css',
      './recipes/kbd.css',
      './theme',
    ])
  })
})

describe('appendRecipeImport', () => {
  it('appends after the last component import', () => {
    const css = `@import './reset.css';
@import '../components/badge/badge.css' layer(components);
@import '../media/lightbox.css' layer(components);
`
    assert.equal(
      appendRecipeImport(css, 'card'),
      `@import './reset.css';
@import '../components/badge/badge.css' layer(components);
@import '../components/card/card.css' layer(components);
@import '../media/lightbox.css' layer(components);
`
    )
  })
})

const archetypes = `export const visualArchetypes = {
  marker: {
    id: 'marker',
    label: 'Markers',
    components: ['Avatar', 'Badge'],
    contracts: ['marker'],
  },
  trigger: {
    id: 'trigger',
    label: 'Triggers',
    components: [
      'DialogTrigger',
    ],
    contracts: ['trigger'],
  },
}
`

describe('archetypes', () => {
  it('lists the archetype ids', () => {
    assert.deepEqual(archetypeIds(archetypes), ['marker', 'trigger'])
  })

  it('adds the component to the chosen archetype only', () => {
    const next = addToArchetype(archetypes, 'marker', 'StatMeter')
    assert.match(next, /components: \['Avatar', 'Badge', 'StatMeter'\]/)
    assert.match(next, /'DialogTrigger',\n/)
  })

  it('rejects an unknown archetype', () => {
    assert.throws(() => addToArchetype(archetypes, 'nope', 'X'), /unknown visual archetype/)
  })
})

const catalog = `const componentDefinitions = {
  badge: {
    relatedSlugs: ['kbd'],
  },
  'input-otp': {
    relatedSlugs: ['input'],
  },
  kbd: {
    relatedSlugs: ['badge'],
  },
}

export const groups = [
  {
    items: components('feedback', [
      'badge',
      'kbd',
    ]),
  },
]
`

describe('catalog', () => {
  it('reads slugs and categories', () => {
    assert.deepEqual(catalogSlugs(catalog), ['badge', 'input-otp', 'kbd'])
    assert.deepEqual(catalogCategories(catalog), ['feedback'])
  })

  it('inserts a definition in order, quoting kebab-case keys', () => {
    const next = insertCatalogDefinition(catalog, 'icon-grid', { usageExports: ['IconGrid'] })
    assert.deepEqual(catalogSlugs(next), ['badge', 'icon-grid', 'input-otp', 'kbd'])
    assert.match(next, /^ {2}'icon-grid': \{ usageExports: \['IconGrid'\] \},$/m)
  })

  it('adds the slug to its group in order', () => {
    const next = insertCatalogGroupSlug(catalog, 'feedback', 'card')
    assert.match(
      next,
      /components\('feedback', \[\n {6}'badge',\n {6}'card',\n {6}'kbd',\n {4}\]\)/
    )
  })
})

describe('contract', () => {
  const names = { slug: 'stat-meter', camel: 'statMeter', pascal: 'StatMeter' }

  it('starts the contract as preview and writes the usage guidance', () => {
    const usage = {
      summary: 'A summary.',
      when: 'One value.',
      whenNot: [{ case: 'A running task', use: 'progress' }],
      guidance: ['Give it a label.'],
      related: ['badge', 'kbd'],
    }
    const spec = JSON.parse(specSource(names, 'marker', usage))
    assert.equal(spec.contract.maturity, 'preview')
    assert.deepEqual(spec.usage, usage)
  })

  it('reads what to use instead as a component or as words', () => {
    const known = ['progress']
    assert.deepEqual(parseWhenNot('A running task=progress', known), {
      case: 'A running task',
      use: 'progress',
    })
    assert.deepEqual(parseWhenNot('Live data = A charting library', known), {
      case: 'Live data',
      instead: 'A charting library',
    })
    assert.throws(() => parseWhenNot('A running task=progres', known), /has no spec/)
    assert.throws(() => parseWhenNot('A running task', known), /<situation>/)
    assert.throws(() => parseWhenNot('Live data=a charting library.', known), /capital/)
  })
})

describe('generateSteps', () => {
  const line = step => step.join(' ')
  const lines = generateSteps.map(line)

  it('regenerates the lint rule data and the agent index before anything that needs a build', () => {
    const firstBuild = lines.findIndex(step => step.endsWith(' build'))
    for (const step of [
      '--filter @atom63/eslint-plugin generate:data',
      '--filter @atom63/cli generate:index',
    ]) {
      const at = lines.indexOf(step)
      assert.ok(at !== -1 && at < firstBuild, `${step} is missing or runs after a build`)
    }
  })

  it('builds every package the API report reads before running it', () => {
    const source = readFileSync(new URL('../api-report.mjs', import.meta.url), 'utf8')
    const table = /const packages = \{([\s\S]*?)\n\}/.exec(source)?.[1] ?? ''
    const reported = [...table.matchAll(/'packages\/([\w-]+)': \{([^}]*)\}/g)]
      .filter(([, , entries]) => entries.includes("'dist/"))
      .map(match => match[1])
    assert.ok(reported.includes('ui-react'), 'found no package table in api-report.mjs')
    const report = lines.indexOf('api:report')
    for (const name of reported) {
      const at = lines.indexOf(`--filter @atom63/${name} build`)
      assert.ok(at !== -1 && at < report, `${name} is not built before api:report`)
    }
  })

  it('names only scripts that exist', () => {
    for (const step of generateSteps) {
      const script = step.at(-1)
      const dir = step[0] === '--filter' ? `packages/${step[1].replace('@atom63/', '')}/` : ''
      const manifest = JSON.parse(
        readFileSync(new URL(`../../../${dir}package.json`, import.meta.url), 'utf8')
      )
      assert.ok(manifest.scripts[script], `${line(step)}: no such script`)
    }
  })
})
