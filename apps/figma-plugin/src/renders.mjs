/**
 * Render sheets: what the browser draws, next to the cells and the spec. A cell shows a part's
 * values; only a render shows the component. The pictures are the Storybook visual baselines
 * (apps/storybook/visual/__screenshots__), which CI records and compares, so they always match
 * `main`. This file picks each component's stories and lays them out; scripts/build-renders.mjs
 * packs the pixels.
 */
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SPECS } from './spec-sheets.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
export const BASELINES = path.join(repo, 'apps/storybook/visual/__screenshots__')
const SUFFIX = '-chromium-linux.png'

/** Story id prefixes for the components whose stories are not named after them. */
const STORIES = {
  'appearance-menu': ['ui-react-atom63theme'],
  form: ['ui-react-form-'],
  inform: ['inform-runtime'],
  'mdx-compare': ['mdx-blocks-compare-'],
  'mdx-code-block': ['mdx-blocks-codeblock'],
  'mdx-color-swatch': ['mdx-blocks-colorswatchitem'],
  'mdx-comparison-pair': ['mdx-blocks-comparisonpair'],
  'mdx-credits': ['mdx-blocks-creditsblock'],
  'mdx-demo-stage': ['mdx-blocks-demostage'],
  'mdx-doc-example': ['mdx-blocks-docexample'],
  'mdx-example': ['mdx-prose-examplecontainer'],
  'mdx-frame': [
    'mdx-foundations-frame-content',
    'mdx-foundations-frame-subframes',
    'mdx-foundations-frame-surface',
  ],
  'mdx-frame-item': ['mdx-foundations-frame-item'],
  'mdx-image-compare': ['mdx-blocks-imagecompare'],
  'mdx-key-idea': ['mdx-blocks-keyidea'],
  'mdx-layer-stack': ['mdx-blocks-layerstack'],
  'mdx-layout': [
    'mdx-primitives-aside',
    'mdx-primitives-bleed',
    'mdx-primitives-grid',
    'mdx-primitives-section',
    'mdx-primitives-stack',
  ],
  'mdx-media': ['mdx-blocks-figureblock', 'mdx-blocks-mediacaption'],
  'mdx-media-placeholder': ['mdx-blocks-mediaplaceholder'],
  'mdx-mermaid': ['mdx-blocks-mermaiddiagram'],
  'mdx-page-meta': ['mdx-blocks-pagemeta'],
  'mdx-page-toc': ['mdx-blocks-page-table-of-contents'],
  'mdx-prose': ['mdx-prose-typography'],
  'mdx-resource-list': ['mdx-blocks-resourcelist'],
  'mdx-scroll-stage': ['mdx-blocks-scrollstage'],
  'mdx-stat-card': ['mdx-blocks-stat'],
  'mdx-technical-frame': ['mdx-foundations-frame-technical'],
  'mdx-video': ['mdx-blocks-video'],
  'page-layout': [
    'ui-react-page-',
    'ui-react-container-',
    'ui-react-section-',
    'ui-react-readerlayout-',
  ],
  'widget-hosted-shell': ['widgets-hosted-shell'],
  'widget-state-feedback': ['widgets-states'],
  'widget-type': ['widgets-units-and-scale'],
}

/** Stories that check the contract or a mechanism, not a look. */
const SKIP = /-(contract|endpoints|playground|programmatic|missing-anchor)(-|$)/
/** Which story leads: the plain ones first, then variants, then edge cases. */
const ORDER = [
  /-(default|overview)$/,
  /-variants?(-|$)/,
  /-sizes?(-|$)/,
  /-tones?(-|$)/,
  /-(states?|status|statuses)(-|$)/,
  /-themes$/,
  /-dark$/,
]
const rank = story => {
  const i = ORDER.findIndex(re => re.test(story))
  return i < 0 ? ORDER.length : i
}

export const ALL_STORIES = readdirSync(BASELINES)
  .filter(f => f.endsWith(SUFFIX))
  .map(f => f.slice(0, -SUFFIX.length))
  .sort()

export const fileOf = story => path.join(BASELINES, `${story}${SUFFIX}`)

const prefixesOf = name => {
  if (STORIES[name]) return STORIES[name]
  if (name.startsWith('mdx-')) return [`mdx-blocks-${name.slice(4)}-`]
  if (name.startsWith('widget-')) return [`widgets-${name.slice(7)}-`]
  if (name.startsWith('inform-')) return [`${name}-`]
  return [`ui-react-${name.replace(/-/g, '')}-`, `ui-react-${name}-`]
}

/** A component's stories, most telling first. */
export function storiesOf(name) {
  const prefixes = prefixesOf(name)
  const all = ALL_STORIES.filter(s => prefixes.some(p => `${s}-`.startsWith(p)))
  const shown = all.filter(s => !SKIP.test(s))
  return (shown.length ? shown : all).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
}

/** The story's own words: its id without the component prefix. */
export function labelOf(name, story) {
  const prefix = prefixesOf(name).find(p => `${story}-`.startsWith(p)) ?? ''
  const words = STORIES[name]
    ? story.replace(/^(ui-react|mdx-(blocks|foundations|primitives|prose)|widgets|inform)-/, '')
    : story.slice(prefix.length)
  return words.replace(/-/g, ' ').trim() || 'default'
}

/** Components with at least one baseline. */
export const RENDERED = SPECS.filter(name => storiesOf(name).length)
