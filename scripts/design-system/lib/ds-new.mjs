/**
 * Pure helpers for `pnpm ds:new`: names, the registry insertions a new
 * component needs, and the files it starts from. Every insertion throws when
 * its anchor is missing, so a registry that changes shape breaks the scaffold
 * loudly (the CI dry run catches it) instead of producing a half-wired
 * component.
 */
import { readFileSync } from 'node:fs'

/** @param {string} slug kebab-case component name, e.g. `stat-meter` */
export function componentNames(slug) {
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`"${slug}" is not a kebab-case component name (e.g. stat-meter)`)
  }
  const parts = slug.split('-')
  const pascal = parts.map(part => part[0].toUpperCase() + part.slice(1)).join('')
  return { slug, pascal, camel: pascal[0].toLowerCase() + pascal.slice(1) }
}

const EXPORT_STATEMENT = /^export (?:type )?\{[\s\S]*?\} from '([^']+)'\n/gm

/**
 * Insert `block` among the `export … from '<path>'` statements whose path
 * `familyOf` recognises, before the first family that sorts after `slug`.
 * @param {string} source
 * @param {string} slug
 * @param {string} block
 * @param {(path: string) => string | null} familyOf
 */
export function insertExportBlock(source, slug, block, familyOf) {
  let insertAt = -1
  let lastFamilyEnd = -1
  for (const match of source.matchAll(EXPORT_STATEMENT)) {
    const family = familyOf(match[1])
    if (family === null) continue
    if (family === slug) throw new Error(`exports for "${slug}" already exist`)
    lastFamilyEnd = match.index + match[0].length
    if (insertAt === -1 && family > slug) insertAt = match.index
  }
  if (lastFamilyEnd === -1) throw new Error('found no component export statements to sort among')
  const at = insertAt === -1 ? lastFamilyEnd : insertAt
  return source.slice(0, at) + block + source.slice(at)
}

export const foundationFamily = path =>
  path.match(/^\.\/components\/([a-z0-9-]+)\/\1-contract$/)?.[1] ?? null
export const reactFamily = path => path.match(/^\.\/components\/([a-z0-9-]+)$/)?.[1] ?? null

/** Add `./recipes/<slug>.css` to the package exports, in order among the recipes. */
export function insertRecipeExport(packageJsonText, slug) {
  const pkg = JSON.parse(packageJsonText)
  const key = `./recipes/${slug}.css`
  if (key in pkg.exports) throw new Error(`${key} is already exported`)
  const entries = Object.entries(pkg.exports)
  const recipeIndexes = entries.flatMap(([name], index) =>
    name.startsWith('./recipes/') ? [index] : []
  )
  if (recipeIndexes.length === 0) throw new Error('package.json has no ./recipes/* exports')
  const after = recipeIndexes.find(index => entries[index][0] > key)
  const at = after ?? recipeIndexes.at(-1) + 1
  entries.splice(at, 0, [key, `./src/components/${slug}/${slug}.css`])
  pkg.exports = Object.fromEntries(entries)
  return `${JSON.stringify(pkg, null, 2)}\n`
}

/** Append the recipe to recipes.css after the last component import. */
export function appendRecipeImport(css, slug) {
  const line = `@import '../components/${slug}/${slug}.css' layer(components);\n`
  const imports = [...css.matchAll(/^@import '\.\.\/components\/[^']+' layer\(components\);\n/gm)]
  if (imports.length === 0) throw new Error('recipes.css has no component imports')
  const last = imports.at(-1)
  const at = last.index + last[0].length
  return css.slice(0, at) + line + css.slice(at)
}

/** Add the component to its visual archetype's `components` list. */
export function addToArchetype(source, archetype, pascal) {
  const block = new RegExp(`^  ${archetype}: \\{[\\s\\S]*?^  \\},?$`, 'm').exec(source)
  if (!block) throw new Error(`unknown visual archetype "${archetype}"`)
  const list = /components: \[([\s\S]*?)\]/.exec(block[0])
  if (!list) throw new Error(`archetype "${archetype}" has no components list`)
  const names = [...list[1].matchAll(/'([^']+)'/g)].map(match => match[1])
  if (names.includes(pascal)) throw new Error(`${pascal} is already in the ${archetype} archetype`)
  const updated = block[0].replace(
    list[0],
    `components: [${[...names, pascal].map(name => `'${name}'`).join(', ')}]`
  )
  return source.slice(0, block.index) + updated + source.slice(block.index + block[0].length)
}

/** The ids of the visual archetypes, in declaration order. */
export function archetypeIds(source) {
  return [...source.matchAll(/^ {2}([a-z]+): \{\n {4}id: '\1',/gm)].map(match => match[1])
}

/**
 * Insert a `componentDefinitions` entry in alphabetical order: the React exports its usage
 * snippet imports. Its guidance (summary, when to use it, related) goes in the spec's `usage`.
 * @param {string} source component-catalog.ts
 * @param {string} slug
 * @param {{ usageExports: string[] }} definition
 */
export function insertCatalogDefinition(source, slug, definition) {
  const start = source.indexOf('const componentDefinitions')
  if (start === -1) throw new Error('component-catalog.ts has no componentDefinitions')
  const end = source.indexOf('\n}', start)
  const keys = [...source.slice(start, end).matchAll(/^ {2}'?([a-z0-9-]+)'?: \{/gm)]
  if (keys.some(key => key[1] === slug)) throw new Error(`catalog already defines "${slug}"`)
  const next = keys.find(key => key[1] > slug)
  const quote = value => `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`
  const key = slug.includes('-') ? quote(slug) : slug
  const entry = `  ${key}: { usageExports: [${definition.usageExports.map(quote).join(', ')}] },\n`
  const at = next ? start + next.index : end + 1
  return source.slice(0, at) + entry + source.slice(at)
}

/** The slugs `componentDefinitions` already knows. */
export function catalogSlugs(source) {
  const start = source.indexOf('const componentDefinitions')
  const end = source.indexOf('\n}', start)
  return [...source.slice(start, end).matchAll(/^ {2}'?([a-z0-9-]+)'?: \{/gm)].map(
    match => match[1]
  )
}

/** The catalog group ids, from `components('<id>', [...])`. */
export function catalogCategories(source) {
  return [...source.matchAll(/components\('([a-z-]+)', \[/g)].map(match => match[1])
}

/** Add the slug to a catalog group's list, alphabetically. */
export function insertCatalogGroupSlug(source, category, slug) {
  const open = source.indexOf(`components('${category}', [`)
  if (open === -1) throw new Error(`unknown catalog category "${category}"`)
  const listStart = source.indexOf('[', open) + 1
  const listEnd = source.indexOf(']', listStart)
  const slugs = [...source.slice(listStart, listEnd).matchAll(/'([a-z0-9-]+)'/g)].map(
    match => match[1]
  )
  const sorted = [...slugs, slug].sort()
  const indent = /\n(\s*)'/.exec(source.slice(listStart, listEnd))?.[1] ?? '      '
  const body = `\n${sorted.map(item => `${indent}'${item}',`).join('\n')}\n${indent.slice(2)}`
  return source.slice(0, listStart) + body + source.slice(listEnd)
}

/* ── Files ───────────────────────────────────────────────────────────────── */

const usageSchema = JSON.parse(
  readFileSync(
    new URL('../../../packages/design/schema/component.schema.json', import.meta.url),
    'utf8'
  )
).properties.usage.properties

/** Hold a `whenNot` text to the spec schema, before the scaffold writes anything. */
function phrase(text, field) {
  const { maxLength, pattern } = usageSchema.whenNot.items.properties[field]
  if (text.length > maxLength || !new RegExp(pattern).test(text)) {
    throw new Error(
      `--when-not "${text}" must start with a capital, end without a full stop and stay under ${maxLength + 1} characters`
    )
  }
}

/** `--when-not` text, `<situation>=<slug or words>`, as a spec's `whenNot` row. */
export function parseWhenNot(text, knownSpecs) {
  const [situation, instead] = text.split(/=(.*)/s).map(part => part.trim())
  if (!situation || !instead) {
    throw new Error(`--when-not "${text}" must be "<situation>=<slug or words>"`)
  }
  phrase(situation, 'case')
  if (knownSpecs.includes(instead)) return { case: situation, use: instead }
  if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(instead)) {
    throw new Error(`--when-not names "${instead}", which has no spec`)
  }
  phrase(instead, 'instead')
  return { case: situation, instead }
}

/**
 * The component's spec in packages/design: the one source of its contract (the `contract` block,
 * which `pnpm generate:design` writes to ui-foundation/contracts for the TypeScript generator) and a
 * first, minimal design point of view that passes `pnpm check:completeness` as scaffolded.
 */
export function specSource(
  { slug, pascal },
  archetype,
  { summary, when, whenNot, guidance, related }
) {
  const ref = key => ({ $ref: `#/lists/${key}` })
  const test = name => ({
    renderer: 'react',
    file: `packages/ui-react/src/components/${slug}/${slug}.test.tsx`,
    name,
  })
  const source = {
    $schema: '../../schema/component.schema.json',
    component: slug,
    intent: summary,
    usage: { summary, when, whenNot, guidance, related },
    anatomy: {
      root: { role: `The ${pascal}: its slot and size.`, presence: 'always' },
    },
    states: {
      precedence: ['rest'],
      values: { rest: { description: `The ${pascal} at rest.`, drawn: 'base', required: true } },
    },
    behavior: {
      render: {
        description: `It renders its slot at the size asked for, \`md\` unless set.`,
        states: ['rest'],
        outcomes: ['renders-at-its-size'],
      },
    },
    outcomes: {
      'renders-at-its-size': {
        kind: 'shared',
        description: 'It carries its slot and the contract default size, or the size given.',
        tests: [test('renders its slot with the default size'), test('applies the given size')],
      },
    },
    motion: 'none',
    contract: {
      // A new component is shown as Preview in the docs catalog until it is marked stable.
      maturity: 'preview',
      lists: {
        sizes: ['sm', 'md'],
        slots: [slug],
        states: ['rest'],
        visualArchetypes: [archetype],
      },
      contract: {
        defaultSize: 'md',
        sizes: ref('sizes'),
        slots: ref('slots'),
        states: ref('states'),
        visualArchetypes: ref('visualArchetypes'),
      },
    },
  }
  return `${JSON.stringify(source, null, 2)}
`
}

export function foundationExportBlock({ camel, pascal, slug }) {
  const path = `./components/${slug}/${slug}-contract`
  return `export {
  ${camel}Contract,
  ${camel}Sizes,
  ${camel}Slots,
  ${camel}States,
  ${camel}VisualArchetypes,
} from '${path}'
export type {
  ${pascal}Contract,
  ${pascal}Size,
  ${pascal}Slot,
  ${pascal}State,
  ${pascal}VisualArchetype,
} from '${path}'
`
}

export function reactExportBlock({ pascal, slug }) {
  return `export { ${pascal} } from './components/${slug}'
export type { ${pascal}Props } from './components/${slug}'
`
}

export function componentFile({ camel, pascal, slug }) {
  return `import { type ${pascal}Size, ${camel}Contract } from '@atom63/ui-foundation'
import { readFileSync } from 'node:fs'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export type ${pascal}Props = React.ComponentProps<'div'> & {
  size?: ${pascal}Size
}

/* TODO(ds:new): describe what ${pascal} is for and what it is not for. */
export function ${pascal}({
  className,
  size = ${camel}Contract.defaultSize,
  ...props
}: ${pascal}Props): React.ReactElement {
  return (
    <div className={cn('a63-${pascal}', className)} data-size={size} data-slot="${slug}" {...props} />
  )
}
`
}

export function componentIndexFile({ pascal, slug }) {
  return `export { ${pascal} } from './${slug}'
export type { ${pascal}Props } from './${slug}'
`
}

/**
 * The component's look as design data (ADR 0010): packages/design/components/<slug>/recipe.json.
 * `pnpm generate:design` prints <slug>.css from it, its binding and its native structure, and
 * `pnpm check:single-source` fails on a component stylesheet written by hand.
 */
export function recipeSource({ pascal, slug }, archetype) {
  const v = name => ({ var: name })
  const recipe = {
    $schema: '../../schema/recipe.schema.json',
    component: slug,
    description: `How ${pascal} looks at each size: the ${archetype} archetype. TODO(ds:new): say which contract levers it reads. ${slug}.native.css holds the layout.`,
    axes: ['size'],
    rules: [
      {
        description: `The md ${pascal}: TODO(ds:new) describe the look.`,
        when: {},
        properties: {
          gap: v('--a63-space-2'),
          'padding-block': v('--a63-space-2'),
          'padding-inline': v('--a63-space-3'),
          'border-width': v('--a63-control-border-width'),
          'border-style': { keyword: 'solid' },
          'border-color': v('--a63-border-subtle'),
          'border-radius': v('--a63-control-radius'),
          'background-color': v('--a63-surface-panel'),
          color: v('--a63-text-primary'),
          'font-size': v('--a63-control-font-size-md'),
        },
      },
      {
        description: 'size="sm": one step tighter, in the sm control size.',
        when: { size: 'sm' },
        properties: {
          'padding-block': v('--a63-space-1'),
          'padding-inline': v('--a63-space-2'),
          'font-size': v('--a63-control-font-size-sm'),
        },
      },
    ],
  }
  return `${JSON.stringify(recipe, null, 2)}
`
}

/** How the web renderer draws the recipe: the root class and the attribute of each axis. */
export function bindingSource({ pascal, slug }) {
  const binding = {
    $comment: `How the web renderer draws ${pascal}'s recipe (packages/design/components/${slug}/recipe.json): the root class and the attribute of the size axis. \`pnpm generate:design\` reads it to write ${slug}.css.`,
    recipe: `packages/design/components/${slug}/recipe.json`,
    native: `${slug}.native.css`,
    output: `${slug}.css`,
    root: `.a63-${pascal}`,
    slotPrefix: `--${slug}-`,
    parts: { root: '' },
    axes: { size: 'data-size' },
    states: {},
  }
  return `${JSON.stringify(binding, null, 2)}
`
}

/** The structure the recipe's rules are printed into: layout only, never a design value. */
export function nativeFile({ pascal, slug }) {
  return `/*
 * ${pascal} structure: TODO(ds:new) say what the layout is. The recipe (its fill, edge, spacing
 * and type per size) is design data in packages/design/components/${slug}/recipe.json;
 * \`pnpm generate:design\` writes ${slug}.css from the two. Edit structure here and values there;
 * never edit ${slug}.css.
 */

.a63-${pascal} {
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

/* @recipe: the generated recipe rules go here. */
`
}

/** The web renderer's proof that Chromium draws the recipe's golden cells. */
export function cellsTestFile({ pascal, slug }) {
  return `// ${pascal}'s golden cells (packages/design/generated/${slug}.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/${slug}.cells.json'
import binding from '../../../ui-react/src/components/${slug}/${slug}.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A ${pascal} as the web binding draws a cell. TODO(ds:new): draw every part the recipe names. */
function draw(id: string): Promise<Drawn> {
  const [size] = id.split('/')
  const root = document.createElement('div')
  root.className = 'a63-${pascal}'
  Object.assign(root.dataset, { slot: '${slug}', size })
  const probe = document.createElement('i')
  root.append('${pascal}', probe)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root }, probes: { root: probe } })
}

describe('${pascal} golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 2 })
})
`
}

/** renderers.json with the web renderer's cells check for the new recipe. */
export function addReactCells(source, { pascal, slug }) {
  const renderers = JSON.parse(source)
  const cells = renderers.renderers?.react?.cells
  if (!cells) throw new Error('renderers.json has no renderers.react.cells')
  cells[slug] = {
    file: `packages/styles/src/recipe-cells/${slug}.browser.test.ts`,
    name: `${pascal} golden cells match Chromium`,
  }
  renderers.renderers.react.cells = Object.fromEntries(
    Object.entries(cells).sort(([a], [b]) => a.localeCompare(b))
  )
  return `${JSON.stringify(renderers, null, 2)}
`
}

export function storyFile({ camel, pascal }) {
  return `import { ${camel}Sizes, themes } from '@atom63/ui-foundation'
import { ${pascal}, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'UI React/${pascal}',
  component: ${pascal},
  argTypes: {
    size: { control: 'inline-radio', options: ${camel}Sizes },
  },
  args: { children: '${pascal}', size: 'md' },
} satisfies Meta<typeof ${pascal}>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      {${camel}Sizes.map(size => (
        <${pascal} key={size} size={size}>
          {size}
        </${pascal}>
      ))}
    </div>
  ),
}

export const Themes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={\`\${theme}-\${mode}\`} mode={mode} theme={theme}>
            <div style={{ background: 'var(--a63-surface-page)', padding: '0.75rem' }}>
              <${pascal}>
                {theme} / {mode}
              </${pascal}>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
`
}

export function testFile({ camel, pascal, slug }) {
  return `import { ${camel}Contract } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ${pascal} } from './${slug}'

describe('${pascal}', () => {
  it('renders its slot with the default size', () => {
    const { container } = render(<${pascal}>Content</${pascal}>)
    const element = container.querySelector('[data-slot="${slug}"]')
    expect(element).toHaveAttribute('data-size', ${camel}Contract.defaultSize)
    expect(element).toHaveTextContent('Content')
  })

  it('applies the given size', () => {
    const { container } = render(<${pascal} size="sm">Content</${pascal}>)
    expect(container.querySelector('[data-slot="${slug}"]')).toHaveAttribute('data-size', 'sm')
  })
})
`
}

export function changesetFile({ pascal }, summary) {
  return `---
'@atom63/ui-foundation': minor
'@atom63/ui-react': minor
---

Add ${pascal}. ${summary}
`
}

/**
 * The `pnpm` commands `ds:new` runs once its files are written, so the scaffold passes CI as it
 * stands. The lint rule data and the agent index come first: they read the sources, not a build.
 * `api:report` reads the build of every package it reports on, so all of them are built, in
 * dependency order: a fresh checkout has none.
 */
export const generateSteps = [
  ['--filter', '@atom63/eslint-plugin', 'generate:data'],
  ['--filter', '@atom63/cli', 'generate:index'],
  ['--filter', '@atom63/ui-foundation', 'build'],
  ['--filter', '@atom63/ui-react', 'build'],
  ['--filter', '@atom63/mdx', 'build'],
  ['--filter', '@atom63/inform', 'build'],
  ['--filter', '@atom63/agent', 'build'],
  ['--filter', '@atom63/widgets', 'build'],
  ['check:package-surface'],
  ['api:report'],
  ['--filter', '@atom63/ui-react', 'generate:utilities'],
]
