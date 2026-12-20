// MdxMedia's golden cells (packages/design/generated/mdx-media.cells.json) against Chromium; see
// ./cells.ts.
import { afterAll, describe } from 'vitest'

import '../../../mdx/src/foundations/media/media.css'
import table from '../../../design/generated/mdx-media.cells.json'
import binding from '../../../mdx/src/foundations/media/media.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: Element[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/** Each `(hover: …)` rule of the page's stylesheets, with the query it was written with. */
const written = new WeakMap<CSSStyleSheet, Map<number, string>>()
const hoverRules = (): [CSSMediaRule, string][] =>
  [...document.styleSheets].flatMap(sheet => {
    const texts = written.get(sheet) ?? new Map<number, string>()
    written.set(sheet, texts)
    return [...sheet.cssRules].flatMap((rule, index): [CSSMediaRule, string][] => {
      if (!(rule instanceof CSSMediaRule)) return []
      const text = texts.get(index) ?? rule.media.mediaText
      texts.set(index, text)
      return /^\(hover: (none|hover)\)$/.test(text) ? [[rule, text]] : []
    })
  })

/**
 * Plays a mouse, which can hover, or a touch screen, which cannot. Chromium cannot emulate the
 * hover media feature (Emulation.setEmulatedMedia ignores it, and touch emulation sets it for the
 * rest of the run), so the page's own `(hover: …)` rules are switched on or off in the CSSOM.
 */
function emulateHover(can: boolean) {
  for (const [rule, text] of hoverRules())
    rule.media.mediaText =
      text === '(hover: none)' ? (can ? 'not all' : 'all') : can ? 'all' : 'not all'
}

/**
 * A framed figure whose picture opens in the gallery, with an aside, as the web binding draws
 * it in the cell's state: hover and keyboard focus are forced on the trigger, and whether the
 * device can hover is emulated for the page.
 */
async function draw(id: string): Promise<Drawn> {
  const state = id.split('@')[0] || 'rest'
  emulateHover(state !== 'no-hover')
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.setAttribute('class', 'mdx-lightbox-badge-icon')
  const badge = el('span', 'mdx-lightbox-badge', icon)
  const image = el('img', 'mdx-media-image')
  const trigger = el('button', 'mdx-lightbox-trigger', image, badge)
  const frame = el('div', 'mdx-media-frame mdx-media-framed', trigger)
  const aside = el('aside', 'mdx-media-aside')
  aside.textContent = 'An aside'
  const caption = el('figcaption', 'mdx-figcaption')
  caption.textContent = 'A caption'
  const root = el('figure', 'mdx-media', frame, caption, aside)
  const embed = el('video', 'mdx-media-framed mdx-media-embed')
  const audio = el('audio', 'mdx-media-audio')
  const rawImage = el('img', '')
  const rawFigureFirst = el('figure', '', rawImage)
  const rawVideo = el('video', '')
  const rawCaption = el('figcaption', '')
  rawCaption.textContent = 'A raw caption'
  const rawFigure = el('figure', '', rawVideo, rawCaption)
  const rawIframe = el('iframe', '')
  const rawFigureLast = el('figure', '', rawIframe)
  const article = el('article', 'mdx', rawFigureFirst, root, embed, audio, rawFigure, rawFigureLast)
  host.replaceChildren(article)
  if (state === 'hover') await force(trigger, ['hover'])
  if (state === 'focus-visible') await force(trigger, ['focus-visible'])
  return {
    elements: {
      root,
      frame,
      framed: frame,
      image,
      aside,
      trigger,
      badge,
      'badge-icon': icon as unknown as HTMLElement,
      caption,
      'raw-caption': rawCaption,
      embed,
      audio,
      'raw-figure': rawFigure,
      'raw-figure-first': rawFigureFirst,
      'raw-figure-last': rawFigureLast,
      'raw-video': rawVideo,
      'raw-image': rawImage,
      'raw-iframe': rawIframe,
    },
    probes: {},
  }
}

afterAll(() => {
  for (const [rule, text] of hoverRules()) rule.media.mediaText = text
})

describe('MdxMedia golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 4 })
})
