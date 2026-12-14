import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  checkTemplates,
  importSpecifiers,
  isAllowedImport,
  parseTemplateMetadata,
} from './templates-check.mjs'

const metadata = (fields = {}) =>
  `export const template = ${JSON.stringify(
    {
      id: 'page-header',
      kind: 'block',
      title: 'Page header',
      description: 'A title with actions.',
      category: 'layout',
      tags: ['title'],
      readiness: 'draft',
      ...fields,
    },
    null,
    2
  )} as const\n`

const stories =
  'const meta = { parameters: blockParameters }\nexport const Desktop = {}\nexport const Phone = {}\nexport const Themes = {}\nexport const Tablet = {}\nexport const DefaultWide = {}\n'

const block = (source, extra = {}) => ({
  dir: 'blocks',
  files: [{ path: 'blocks/page-header/page-header.tsx', source }],
  id: 'page-header',
  storySource: stories,
  ...extra,
})

const page = (source = "import { PageHeader } from '../../blocks/page-header/page-header'\n") => ({
  dir: 'pages',
  files: [
    {
      path: 'pages/list-page/list-page.tsx',
      source: source + metadata({ id: 'list-page', kind: 'page' }),
    },
  ],
  id: 'list-page',
  storySource: stories,
})

test('parses the metadata literal', () => {
  assert.equal(parseTemplateMetadata(metadata()).id, 'page-header')
  assert.equal(parseTemplateMetadata('export const x = 1'), null)
})

test('lists imports and re-exports', () => {
  const source =
    "import { A } from '@atom63/ui-react'\nimport type { B } from './b'\nexport { C } from '../c'\nimport './side.css'\n"
  assert.deepEqual(
    importSpecifiers(source).sort(),
    ['../c', './b', './side.css', '@atom63/ui-react'].sort()
  )
})

test('allows the design system, react, lucide and files inside src only', () => {
  const from = 'blocks/page-header/page-header.tsx'
  assert.ok(isAllowedImport('@atom63/ui-react', from))
  assert.ok(isAllowedImport('react', from))
  assert.ok(isAllowedImport('lucide-react', from))
  assert.ok(isAllowedImport('../../story-matrix', from))
  assert.ok(!isAllowedImport('../../../../apps/docs/src/app', from))
  assert.ok(!isAllowedImport('@/components/button', from))
  assert.ok(!isAllowedImport('clsx', from))
})

test('passes a complete block used by a page', () => {
  assert.deepEqual(checkTemplates([block(metadata()), page()]), [])
})

test('fails a template that imports an app module', () => {
  const problems = checkTemplates([block("import { x } from '@/lib/app'\n" + metadata()), page()])
  assert.match(problems.join('\n'), /imports "@\/lib\/app"/)
})

test('fails incomplete or mismatched metadata', () => {
  const problems = checkTemplates([
    block(metadata({ id: 'other', kind: 'page', tags: [], readiness: 'done' })),
    page(),
  ])
  const text = problems.join('\n')
  assert.match(text, /does not match its folder/)
  assert.match(text, /kind "page" should be "block"/)
  assert.match(text, /`tags` is missing or empty/)
  assert.match(text, /readiness "done"/)
})

test('fails a block that no page uses', () => {
  assert.match(checkTemplates([block(metadata()), page('')]).join('\n'), /not used by any page/)
})

test('fails missing stories', () => {
  const problems = checkTemplates([
    block(metadata(), { storySource: 'export const Desktop = {}' }),
    page(),
  ])
  assert.match(problems.join('\n'), /no `Phone` story/)
  assert.match(
    checkTemplates([block(metadata(), { storySource: null }), page()]).join('\n'),
    /no stories file/
  )
})

test('fails a flagship template without its tablet and wide stories', () => {
  const problems = checkTemplates([
    block(metadata(), { storySource: stories.replace('export const Tablet = {}\n', '') }),
    page(),
  ]).join('\n')
  assert.match(problems, /blocks\/page-header: stories file has no `Tablet` story/)
  assert.doesNotMatch(problems, /`Wide` story/)
  const other = { ...block(metadata({ id: 'activity-list' })), id: 'activity-list' }
  other.files = [
    { path: 'blocks/activity-list/activity-list.tsx', source: metadata({ id: 'activity-list' }) },
  ]
  other.storySource =
    'const meta = { parameters: blockParameters }\nexport const Desktop = {}\nexport const Phone = {}\nexport const Themes = {}\n'
  assert.doesNotMatch(
    checkTemplates([other, page('')]).join('\n'),
    /activity-list: stories file has no/
  )
})

test('fails stories that do not turn on the landmark rules', () => {
  const problems = checkTemplates([
    block(metadata(), { storySource: stories.replace('blockParameters', '{}') }),
    page(),
  ]).join('\n')
  assert.match(
    problems,
    /blocks\/page-header: stories file does not pass `blockParameters` or `pageParameters`/
  )
  assert.doesNotMatch(problems, /list-page: stories file does not pass/)
})

test('fails a template missing from the catalog', () => {
  const catalog = "import { template as listPage } from './pages/list-page/list-page'\n"
  const problems = checkTemplates([block(metadata()), page()], catalog).join('\n')
  assert.match(problems, /blocks\/page-header: is missing from src\/catalog\.ts/)
  assert.doesNotMatch(problems, /list-page: is missing/)
})

test('fails a ready template without its visual baselines', () => {
  const ready = block(metadata({ readiness: 'ready' }))
  const all = new Set(
    ['desktop', 'phone', 'themes'].map(story => `templates-blocks-page-header-${story}`)
  )
  const missing = checkTemplates([ready, page()], undefined, new Set([...all].slice(0, 2)))
  assert.match(
    missing.join('\n'),
    /is ready but has no visual baseline templates-blocks-page-header-themes/
  )
  assert.deepEqual(checkTemplates([ready, page()], undefined, all), [])
  // A draft needs none.
  assert.deepEqual(checkTemplates([block(metadata()), page()], undefined, new Set()), [])
})

test('fails a template that trips a vibe Button warning', () => {
  const buttons =
    "import { Button } from '@atom63/ui-react'\n" +
    'export const A = () => (\n' +
    '  <>\n' +
    '    <Button variant="primary">New</Button>\n' +
    '    <Button variant="primary">New</Button>\n' +
    '    <Button variant="ghost">More</Button>\n' +
    '  </>\n' +
    ')\n'
  const problems = checkTemplates([block(buttons + metadata()), page()]).join('\n')
  assert.match(problems, /page-header\.tsx:5 has the vibe warning multiple-primary/)
  assert.match(problems, /page-header\.tsx:6 has the vibe warning ghost-without-tone/)
  const calm = buttons
    .replace(
      'variant="primary">New</Button>\n    <Button variant="primary"',
      'variant="primary">New</Button>\n    <Button variant="outline"'
    )
    .replace('variant="ghost"', 'tone="muted" variant="ghost"')
  assert.deepEqual(checkTemplates([block(calm + metadata()), page()]), [])
})
