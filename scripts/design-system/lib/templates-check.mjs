import path from 'node:path'

import { findWarnings } from './vibe-measure.mjs'

/**
 * Pure checks for packages/templates (T5 in docs/design-system/template-library-plan.md).
 * check-templates.mjs reads the files; these functions only look at their text.
 */

export const KINDS = { blocks: 'block', pages: 'page' }
export const READINESS = ['draft', 'ready']
export const REQUIRED_STORIES = ['Desktop', 'Phone', 'Themes']
/*
 * The flagship templates also need a story at the 768px tablet and 1440px wide
 * widths (an export named, or ending in, `Tablet` and `Wide`, which the visual
 * project captures at that width), since their layouts switch between them.
 */
export const RESPONSIVE_TEMPLATES = new Set([
  'app-shell',
  'auth-card',
  'chat-page',
  'chat-panel',
  'dashboard-page',
  'data-table-section',
  'empty-state',
  'filter-bar',
  'list-page',
  'onboarding-page',
  'page-header',
  'settings-page',
  'settings-section',
  'stat-row',
])
const RESPONSIVE_STORIES = ['Tablet', 'Wide']
const METADATA_FIELDS = ['id', 'kind', 'title', 'description', 'category', 'tags', 'readiness']

/** Read the `export const template = { … } as const` literal from a template source. */
export function parseTemplateMetadata(source) {
  const match = source.match(/export const template = (\{[\s\S]*?\n\}) as const/)
  if (!match) return null
  try {
    return new Function(`return (${match[1]})`)()
  } catch {
    return null
  }
}

/** Every module specifier a source imports or re-exports. */
export function importSpecifiers(source) {
  const specifiers = []
  for (const match of source.matchAll(
    /(?:^|\n)\s*(?:import|export)\b[^'"]*?from\s+['"]([^'"]+)['"]/g
  )) {
    specifiers.push(match[1])
  }
  for (const match of source.matchAll(/(?:^|\n)\s*import\s+['"]([^'"]+)['"]/g)) {
    specifiers.push(match[1])
  }
  return specifiers
}

/**
 * A template may import only the design system, React, the icon set and
 * relative files inside the templates source; anything else is an app module
 * or a dependency a product would not have. `fromPath` is the importing file,
 * relative to packages/templates/src. `catalogSource` is src/catalog.ts, which
 * must import every template's metadata.
 */
export function isAllowedImport(specifier, fromPath) {
  if (specifier.startsWith('./') || specifier.startsWith('../')) {
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(fromPath), specifier))
    return !target.startsWith('../')
  }
  return specifier === 'react' || specifier === 'lucide-react' || specifier.startsWith('@atom63/')
}

export function metadataProblems(metadata, { dir, id }) {
  if (!metadata) return ['has no `export const template = { … } as const` metadata']
  const problems = []
  for (const field of METADATA_FIELDS) {
    const value = metadata[field]
    const empty = Array.isArray(value)
      ? value.length === 0
      : typeof value !== 'string' || value === ''
    if (empty) problems.push(`metadata \`${field}\` is missing or empty`)
  }
  if (metadata.id && metadata.id !== id) {
    problems.push(`metadata id "${metadata.id}" does not match its folder "${id}"`)
  }
  if (metadata.kind && metadata.kind !== KINDS[dir]) {
    problems.push(`metadata kind "${metadata.kind}" should be "${KINDS[dir]}" in ${dir}/`)
  }
  if (metadata.readiness && !READINESS.includes(metadata.readiness)) {
    problems.push(
      `metadata readiness "${metadata.readiness}" is not one of ${READINESS.join(', ')}`
    )
  }
  return problems
}

/*
 * Every stories file passes `blockParameters` or `pageParameters`
 * (story-matrix.tsx). Both turn on axe's `region` and
 * `label-content-name-mismatch` rules, so page chrome a product copies must sit
 * in landmarks and keep its visible labels, and both give the story the width a
 * product gives the template, not Storybook's shrink-wrapping centered layout.
 */
export function storyProblems(storySource, { responsive = false } = {}) {
  if (storySource === null) return ['has no stories file']
  const problems = REQUIRED_STORIES.filter(
    name => !new RegExp(`export const ${name}\\b`).test(storySource)
  ).map(name => `stories file has no \`${name}\` story`)
  if (responsive) {
    for (const width of RESPONSIVE_STORIES) {
      if (!new RegExp(`export const \\w*${width}\\b`).test(storySource)) {
        problems.push(`stories file has no \`${width}\` story (a flagship template)`)
      }
    }
  }
  if (!/\b(blockParameters|pageParameters)\b/.test(storySource)) {
    problems.push(
      'stories file does not pass `blockParameters` or `pageParameters` from story-matrix'
    )
  }
  return problems
}

/** The visual baseline name of a template story, as the visual project writes it. */
export const baselineName = (dir, title, story) =>
  `templates-${dir}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${story.toLowerCase()}`

/**
 * Check a set of templates. Each entry is { dir: 'blocks' | 'pages', id,
 * files: [{ path, source }], storySource: string | null }, with each path
 * relative to packages/templates/src. `catalogSource` is src/catalog.ts, which
 * must import every template's metadata. The template's own
 * file is `<id>.tsx`; every other non-story file in its folder is support code
 * held to the same import rule. `baselines`, when given, is the set of visual
 * baseline names: a `ready` template needs one for each required story.
 * Every .tsx file must pass the vibe measures' Button warnings (findWarnings):
 * a template copied into a product must not make its case study warn.
 */
export function checkTemplates(entries, catalogSource, baselines) {
  const problems = []
  const report = (entry, message) => problems.push(`${entry.dir}/${entry.id}: ${message}`)
  const usedBlocks = new Set()
  for (const entry of entries) {
    const main = entry.files.find(file => file.path.endsWith(`/${entry.id}.tsx`))
    if (!main) {
      report(entry, `has no ${entry.id}.tsx`)
      continue
    }
    const metadata = parseTemplateMetadata(main.source)
    for (const message of metadataProblems(metadata, entry)) {
      report(entry, message)
    }
    if (baselines && metadata.readiness === 'ready' && metadata.title) {
      for (const story of REQUIRED_STORIES) {
        const name = baselineName(entry.dir, metadata.title, story)
        if (!baselines.has(name)) report(entry, `is ready but has no visual baseline ${name}`)
      }
    }
    for (const file of entry.files) {
      for (const specifier of importSpecifiers(file.source)) {
        if (!isAllowedImport(specifier, file.path)) {
          report(entry, `${file.path} imports "${specifier}"; use @atom63/*, react or lucide-react`)
        }
        const block = specifier.match(/\/blocks\/([^/]+)\//)
        if (entry.dir === 'pages' && block) usedBlocks.add(block[1])
      }
      if (file.path.endsWith('.tsx')) {
        for (const warning of findWarnings(file.source, file.path)) {
          report(entry, `${file.path}:${warning.line} has the vibe warning ${warning.rule}`)
        }
      }
    }
    const responsive = RESPONSIVE_TEMPLATES.has(entry.id)
    for (const message of storyProblems(entry.storySource, { responsive })) report(entry, message)
  }
  for (const entry of entries) {
    if (entry.dir === 'blocks' && !usedBlocks.has(entry.id)) {
      report(entry, 'is not used by any page')
    }
    if (
      catalogSource !== undefined &&
      !catalogSource.includes(`'./${entry.dir}/${entry.id}/${entry.id}'`)
    ) {
      report(entry, 'is missing from src/catalog.ts')
    }
  }
  return problems
}
