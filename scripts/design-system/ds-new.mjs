/**
 * Scaffold a new web component and wire it into every registry the checks
 * read, then regenerate the audit files. The component starts presentational
 * (a sized, token-styled block); shape it from there. Its look is a recipe in
 * packages/design/components/<slug>/recipe.json with a web binding and native
 * structure; `pnpm generate:design` prints its stylesheet (never hand-written). Its spec, which holds
 * the foundation contract in its `contract` block, is written to
 * packages/design/components/<slug>/component.json; the contract JSON and its
 * TypeScript are generated from it.
 *
 * Usage:
 *   pnpm ds:new <slug> --archetype <id> --category <id> --summary <text>
 *     --when <text> --when-not <situation=slug or words> --guidance <text>
 *     --related <slug,slug> [--dry-run] [--no-generate]
 *
 * --when-not  repeats: a situation it does not fit, then what to use there.
 * --guidance  repeats: one instruction on using it well a time.
 * --dry-run  checks the name, the options and every registry anchor, and
 *            lists what would change, without writing. CI runs it so a
 *            registry that changes shape breaks the scaffold at once.
 * --no-generate  writes the files but skips the rule data, the agent index, the
 *            builds and the audit rewrites.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'

import { execCommandSync } from './lib/command.mjs'
import {
  addToArchetype,
  appendRecipeImport,
  archetypeIds,
  catalogCategories,
  catalogSlugs,
  changesetFile,
  componentFile,
  componentIndexFile,
  componentNames,
  specSource,
  foundationExportBlock,
  foundationFamily,
  generateSteps,
  insertCatalogDefinition,
  insertCatalogGroupSlug,
  insertExportBlock,
  insertRecipeExport,
  reactExportBlock,
  reactFamily,
  recipeSource,
  bindingSource,
  nativeFile,
  cellsTestFile,
  addReactCells,
  storyFile,
  testFile,
  parseWhenNot,
} from './lib/ds-new.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const read = relative => readFileSync(path.join(root, relative), 'utf8')

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    archetype: { type: 'string' },
    category: { type: 'string' },
    summary: { type: 'string' },
    when: { type: 'string' },
    'when-not': { type: 'string', multiple: true, default: [] },
    guidance: { type: 'string', multiple: true, default: [] },
    related: { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
    'no-generate': { type: 'boolean', default: false },
  },
})

function fail(message) {
  process.stderr.write(`ds:new: ${message}\n`)
  process.exit(1)
}

if (positionals.length !== 1) fail('pass exactly one component name, e.g. `pnpm ds:new stat-meter`')
let names
try {
  names = componentNames(positionals[0])
} catch (error) {
  fail(error.message)
}
const { slug, pascal } = names

const paths = {
  archetypes: 'packages/ui-foundation/src/visual-archetypes.ts',
  foundationIndex: 'packages/ui-foundation/src/index.ts',
  reactIndex: 'packages/ui-react/src/index.ts',
  reactPackage: 'packages/ui-react/package.json',
  recipes: 'packages/ui-react/src/styles/recipes.css',
  catalog: 'apps/docs/src/lib/component-catalog.ts',
  spec: `packages/design/components/${slug}/component.json`,
  recipe: `packages/design/components/${slug}/recipe.json`,
  renderers: 'packages/design/renderers.json',
  cells: `packages/styles/src/recipe-cells/${slug}.browser.test.ts`,
  component: `packages/ui-react/src/components/${slug}`,
  changeset: `.changeset/add-${slug}.md`,
}

const archetypes = archetypeIds(read(paths.archetypes))
const catalogSource = read(paths.catalog)
const categories = catalogCategories(catalogSource)
const knownSlugs = catalogSlugs(catalogSource)
const knownSpecs = readdirSync(path.join(root, 'packages/design/components'))
const related = (values.related ?? '')
  .split(',')
  .map(item => item.trim())
  .filter(Boolean)

const problems = []
if (existsSync(path.join(root, paths.component))) problems.push(`${paths.component} already exists`)
if (!archetypes.includes(values.archetype)) {
  problems.push(`--archetype must be one of: ${archetypes.join(', ')}`)
}
if (!categories.includes(values.category)) {
  problems.push(`--category must be one of: ${categories.join(', ')}`)
}
for (const [option, text] of [
  ['summary', values.summary],
  ['when', values.when],
]) {
  if (!text || text.length <= 20)
    problems.push(`--${option} must be a sentence longer than 20 characters`)
}
let whenNot = []
try {
  whenNot = values['when-not'].map(text => parseWhenNot(text, knownSpecs))
} catch (error) {
  problems.push(error.message)
}
if (values['when-not'].length === 0) {
  problems.push('--when-not needs at least one situation, as "<situation>=<slug or words>"')
}
if (values.guidance.length === 0 || values.guidance.some(line => line.length < 10)) {
  problems.push('--guidance needs at least one line of 10 characters or more')
}
if (related.length < 2) problems.push('--related needs at least two existing component slugs')
const unknown = related.filter(item => !knownSlugs.includes(item))
if (unknown.length > 0) problems.push(`--related names unknown slugs: ${unknown.join(', ')}`)
if (problems.length > 0) fail(`\n  ${problems.join('\n  ')}`)

/* Every edit is computed before anything is written, so a missing anchor
   leaves the tree untouched. */
const edits = new Map()
try {
  edits.set(paths.archetypes, addToArchetype(read(paths.archetypes), values.archetype, pascal))
  edits.set(
    paths.foundationIndex,
    insertExportBlock(
      read(paths.foundationIndex),
      slug,
      foundationExportBlock(names),
      foundationFamily
    )
  )
  edits.set(
    paths.reactIndex,
    insertExportBlock(read(paths.reactIndex), slug, reactExportBlock(names), reactFamily)
  )
  edits.set(paths.reactPackage, insertRecipeExport(read(paths.reactPackage), slug))
  edits.set(paths.recipes, appendRecipeImport(read(paths.recipes), slug))
  edits.set(paths.renderers, addReactCells(read(paths.renderers), names))
  edits.set(
    paths.catalog,
    insertCatalogGroupSlug(
      insertCatalogDefinition(catalogSource, slug, { usageExports: [pascal] }),
      values.category,
      slug
    )
  )
} catch (error) {
  fail(`a registry no longer has the shape the scaffold expects: ${error.message}`)
}

const created = new Map([
  [
    paths.spec,
    specSource(names, values.archetype, {
      summary: values.summary,
      when: values.when,
      whenNot,
      guidance: values.guidance,
      related,
    }),
  ],
  [`${paths.component}/index.ts`, componentIndexFile(names)],
  [`${paths.component}/${slug}.tsx`, componentFile(names)],
  [paths.recipe, recipeSource(names, values.archetype)],
  [`${paths.component}/${slug}.binding.json`, bindingSource(names)],
  [`${paths.component}/${slug}.native.css`, nativeFile(names)],
  [paths.cells, cellsTestFile(names)],
  [`${paths.component}/${slug}.stories.tsx`, storyFile(names)],
  [`${paths.component}/${slug}.test.tsx`, testFile(names)],
  [paths.changeset, changesetFile(names, values.summary)],
])

if (values['dry-run']) {
  process.stdout.write(`ds:new ${slug} (dry run): every registry anchor resolved.\n`)
  for (const file of edits.keys()) process.stdout.write(`  edit    ${file}\n`)
  for (const file of created.keys()) process.stdout.write(`  create  ${file}\n`)
  process.exit(0)
}

for (const [file, text] of edits) writeFileSync(path.join(root, file), text)
for (const [file, text] of created) {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
  writeFileSync(path.join(root, file), text)
}

const run = (command, args) => {
  process.stdout.write(`\n$ ${command} ${args.join(' ')}\n`)
  execCommandSync(command, args, { cwd: root, stdio: 'inherit' })
}

// The recipe prints <slug>.css first: Prettier's Tailwind plugin resolves recipes.css, which imports it.
run('node', ['packages/design/scripts/generate.mjs'])
run('pnpm', ['exec', 'prettier', '--write', ...edits.keys(), ...created.keys()])
// The spec writes the contract JSON and the recipe writes <slug>.css (never hand-written: ADR 0010,
// `check:single-source`); the generated TypeScript contracts follow them.
run('node', ['packages/design/scripts/generate.mjs'])
run('node', ['scripts/generate-component-contracts.mjs'])

if (!values['no-generate']) {
  for (const args of generateSteps) run('pnpm', args)
}

process.stdout.write(`
Scaffolded ${pascal}. Next:
  1. Shape the spec and its contract in packages/design/components/${slug}/component.json (then
     run \`pnpm generate:design\` and \`pnpm --filter @atom63/ui-foundation generate:contracts\`),
     the recipe in packages/design/components/${slug}/recipe.json (then \`pnpm generate:design\`;
     never edit ${slug}.css), its native structure, the component and stories (search for
     TODO(ds:new)).
  2. After the contract, the API and the stories settle, rerun \`pnpm api:report\`,
     \`pnpm --filter @atom63/eslint-plugin generate:data\` and
     \`pnpm --filter @atom63/cli generate:index\`.
  3. Push, then run the visual workflow with "update" on the branch to record baselines.
  4. Optional: a hand-written page at apps/docs/src/pages/component-${slug}.mdx.
`)
