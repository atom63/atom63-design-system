import { componentAccessibilityMarkdown } from './component-accessibility'
import { componentContractMarkdown } from './component-contract'
import { type ComponentSpecSource, componentSpecMarkdown } from './component-spec'
import {
  componentCatalogItems,
  componentDocPath,
  componentDocSlug,
  componentLabel,
  type ComponentAxisGuidance,
  type ComponentCatalogItem,
} from './component-catalog'
import { pathForSlug } from './doc-taxonomy'

/**
 * Components with a spec that a "use instead" can name but that have no page in the catalog: the name
 * they are exported under and the docs page that covers them. A unit test fails for one left out.
 */
const outsideCatalog: Readonly<Record<string, { label: string; path: string }>> = {
  'color-slider': {
    label: 'ColorSliderControl or ColorRangeControl',
    path: pathForSlug('foundation-personalization'),
  },
  image: { label: 'Image', path: pathForSlug('pattern-media') },
  'inform-corner-flyout': { label: 'InformCornerFlyout', path: pathForSlug('pattern-inform') },
  'mdx-prose': { label: 'MDX prose', path: pathForSlug('pattern-mdx') },
  'media-lightbox': { label: 'MediaLightbox', path: pathForSlug('pattern-lightbox') },
  'page-layout': { label: 'PageLayout', path: pathForSlug('pattern-layout') },
  'section-header': { label: 'SectionHeader', path: pathForSlug('pattern-section-header') },
  'visual-choice-control': {
    label: 'VisualChoiceControl',
    path: pathForSlug('foundation-personalization'),
  },
  'widget-avatar': { label: 'WidgetAvatar', path: pathForSlug('pattern-widgets') },
  'widget-state-feedback': { label: 'WidgetStateFeedback', path: pathForSlug('pattern-widgets') },
}

export type ComponentWhenNotRow = {
  case: string
  /** What to use instead: a component's name, or words. */
  instead: string
  /** The page of the component to use instead. */
  path?: string
}

/** Where the component does not fit, each with the name and page of what does. */
export function componentWhenNotRows(slug: string): ComponentWhenNotRow[] {
  const item = componentCatalogItems.find(candidate => candidate.slug === slug)
  return (item?.whenNot ?? []).map(({ case: situation, instead, use }) => {
    if (!use) {
      return { case: situation, instead: instead ?? '' }
    }
    if (componentCatalogItems.some(candidate => candidate.slug === use)) {
      return { case: situation, instead: componentLabel(use), path: componentDocPath(use) }
    }
    const outside = outsideCatalog[use]
    if (!outside) {
      throw new Error(`${slug} sends "${situation}" to ${use}, which has no page: add it here`)
    }
    return { case: situation, instead: outside.label, path: outside.path }
  })
}

/** When to use the component, then a table of where to use something else. */
export function componentUsageMarkdown(slug: string): string {
  const item = componentCatalogItems.find(candidate => candidate.slug === slug)
  if (!item) {
    return ''
  }
  const rows = componentWhenNotRows(slug).map(
    row =>
      `| ${tableCell(row.case)} | ${row.path ? `[${row.instead}](${row.path})` : tableCell(row.instead)} |`
  )
  return [item.usage, '', '| Not for | Use instead |', '| --- | --- |', ...rows].join('\n')
}

/** How to use the component well, as a list. */
export function componentGuidanceMarkdown(slug: string): string {
  const item = componentCatalogItems.find(candidate => candidate.slug === slug)
  return (item?.guidance ?? []).map(line => `- ${line}`).join('\n')
}

function tableCell(text: string): string {
  return text.replaceAll('|', '\\|')
}

export type ComponentExportSurface = {
  types: string[]
  values: string[]
}

type ExportNames = ComponentExportSurface

function namesFromExportBlock(block: string): ExportNames {
  const types: string[] = []
  const values: string[] = []

  for (const rawEntry of block.split(',')) {
    const entry = rawEntry.replace(/\/\*[\s\S]*?\*\//g, '').trim()
    if (!entry) {
      continue
    }

    const isType = entry.startsWith('type ')
    const exportedName = entry
      .replace(/^type\s+/, '')
      .split(/\s+as\s+/)
      .at(-1)
      ?.trim()
    if (exportedName) {
      ;(isType ? types : values).push(exportedName)
    }
  }

  return { types, values }
}

function unique(names: readonly string[]): string[] {
  return [...new Set(names)]
}

function allPublicValueExports(source: string): Set<string> {
  const values: string[] = []

  for (const match of source.matchAll(/export\s+(type\s+)?\{([^}]*)\}\s+from\s+['"][^'"]+['"]/g)) {
    if (match[1]) {
      continue
    }
    values.push(...namesFromExportBlock(match[2] ?? '').values)
  }

  return new Set(values)
}

export function componentExportSurface(
  slug: string,
  uiReactIndexSource: string
): ComponentExportSurface {
  const types: string[] = []
  const values: string[] = []

  for (const match of uiReactIndexSource.matchAll(
    /export\s+(type\s+)?\{([^}]*)\}\s+from\s+['"]\.\.?\/components\/([^'"]+)['"]/g
  )) {
    if (match[3] !== slug) {
      continue
    }

    const names = namesFromExportBlock(match[2] ?? '')
    if (match[1]) {
      types.push(...names.values, ...names.types)
    } else {
      values.push(...names.values)
      types.push(...names.types)
    }
  }

  const item = componentCatalogItems.find(candidate => candidate.slug === slug)
  if (item?.additionalValueExports) {
    const publicValues = allPublicValueExports(uiReactIndexSource)
    values.push(...item.additionalValueExports.filter(name => publicValues.has(name)))
  }

  return {
    types: unique(types),
    values: unique(values),
  }
}

export type ComponentAxisGuidanceRow = {
  axis: keyof ComponentAxisGuidance
  label: string
  text: string
  value: string
}

export const componentAxisGuidanceHeading = 'Variants, sizes and states'

/** The heading's anchor, slugified the way the page table of contents and search derive anchors. */
export const componentAxisGuidanceHeadingId = componentAxisGuidanceHeading
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/(^-|-$)/g, '')

const axisGuidanceLabels: Record<keyof ComponentAxisGuidance, string> = {
  variant: 'Variant',
  size: 'Size',
  state: 'State',
}

/** The catalog's axis guidance as table rows: variants, then sizes, then states. */
export function componentAxisGuidanceRows(slug: string): ComponentAxisGuidanceRow[] {
  const guidance = componentCatalogItems.find(item => item.slug === slug)?.axisGuidance
  if (!guidance) {
    return []
  }

  return Object.entries(axisGuidanceLabels).flatMap(([axis, label]) =>
    Object.entries(guidance[axis as keyof ComponentAxisGuidance] ?? {}).map(([value, text]) => ({
      axis: axis as keyof ComponentAxisGuidance,
      label,
      text,
      value,
    }))
  )
}

/** The axis guidance as a Markdown table, or an empty string when the component has none. */
function componentAxisGuidanceMarkdown(slug: string): string {
  const rows = componentAxisGuidanceRows(slug)
  if (rows.length === 0) {
    return ''
  }

  return [
    '| Axis | Value | Guidance |',
    '| --- | --- | --- |',
    ...rows.map(row => `| ${row.label} | \`${row.value}\` | ${tableCell(row.text)} |`),
  ].join('\n')
}

/** The heading plus the axis guidance table, or an empty string when the component has none. */
export function componentAxisGuidanceSectionMarkdown(slug: string): string {
  const table = componentAxisGuidanceMarkdown(slug)
  return table ? `## ${componentAxisGuidanceHeading}\n\n${table}` : ''
}

export type ComponentDoc = {
  guidance: readonly string[]
  item: ComponentCatalogItem
  label: string
  path: string
  related: readonly ComponentCatalogItem[]
  slug: string
  summary: string
  usageExports: readonly string[]
}

export function getComponentDoc(slug: string): ComponentDoc | null {
  const item = componentCatalogItems.find(candidate => candidate.slug === slug)
  if (!item) {
    return null
  }

  return {
    guidance: item.guidance,
    item,
    label: componentLabel(slug),
    path: componentDocPath(slug),
    related: item.relatedSlugs.flatMap(relatedSlug => {
      const related = componentCatalogItems.find(candidate => candidate.slug === relatedSlug)
      return related ? [related] : []
    }),
    slug,
    summary: item.summary,
    usageExports: item.usageExports,
  }
}

function markdownExportList(names: readonly string[]): string {
  return names.length > 0 ? names.map(name => `\`${name}\``).join(', ') : 'None.'
}

/** The generated tail of a component page: design spec, usage, API, contract and related. */
export function componentReferenceMarkdown(
  slug: string,
  uiReactIndexSource: string,
  spec?: ComponentSpecSource
): string {
  const doc = getComponentDoc(slug)
  if (!doc) {
    return ''
  }

  const related = doc.related
    .map(item => `- [${componentLabel(item.slug)}](${componentDocPath(item.slug)})`)
    .join('\n')
  const exports = componentExportSurface(slug, uiReactIndexSource)
  const contract = componentContractMarkdown(slug)
  const design = spec ? `${componentSpecMarkdown(spec)}\n\n` : ''

  return `${design}## Usage

\`\`\`tsx
import { ${doc.usageExports.join(', ')} } from '${doc.item.importPath}'
\`\`\`

## API surface

**Values:** ${markdownExportList(exports.values)}

**Types:** ${markdownExportList(exports.types)}

TypeScript remains the source of truth for complete prop contracts.
${contract ? `\n${contract}\n` : ''}
## Related components

${related}`
}

export function componentDocMarkdown(
  slug: string,
  uiReactIndexSource: string,
  { demo, spec }: { demo?: string; spec?: ComponentSpecSource } = {}
): string {
  const doc = getComponentDoc(slug)
  if (!doc) {
    return ''
  }

  const status = doc.item.status === 'stable' ? 'Stable' : 'Preview'
  const axisGuidance = componentAxisGuidanceSectionMarkdown(slug)
  const accessibility = componentAccessibilityMarkdown(slug)
  const reference = componentReferenceMarkdown(slug, uiReactIndexSource, spec)

  return `# ${doc.label}

${doc.summary}

**Status:** ${status}

${demo ? `## Preview\n\n\`\`\`tsx\n${demo.trim()}\n\`\`\`\n\n` : ''}## When to use

${componentUsageMarkdown(slug)}

## Guidance

${componentGuidanceMarkdown(slug)}
${axisGuidance ? `\n${axisGuidance}\n` : ''}${accessibility ? `\n${accessibility}\n` : ''}
${reference}
`
}

export function isComponentDocSlug(slug: string): boolean {
  return componentCatalogItems.some(item => componentDocSlug(item.slug) === slug)
}
