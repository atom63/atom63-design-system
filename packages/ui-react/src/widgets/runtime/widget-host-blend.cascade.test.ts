/** @vitest-environment node */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type Page } from 'playwright'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { WidgetHostContentTransition } from './widget-host-content-transition'
import { WidgetHostTitleTransition } from './widget-host-title-transition'

/**
 * Muted widget ink (`text-weather-muted`, `text-on-media-muted`) is a
 * translucent white drawn with `mix-blend-mode: plus-lighter`, which adds
 * light to the card face behind it. The hosted shell's crossfade slot once
 * set `isolation: isolate` and its resting layer kept `will-change: opacity,
 * filter`; either makes an isolated group whose backdrop is transparent, so
 * the blend never reached the face and the ink drew as plain 60% white.
 *
 * This renders the real transitions to markup, places them on a widget face
 * styled by the real stylesheets in Chromium, and checks that a plus-lighter
 * block adds to the face colour instead of compositing over nothing.
 */

const here = path.dirname(fileURLToPath(import.meta.url))
const surfaceCss = readFileSync(path.join(here, '../primitives/widget-surface.css'), 'utf8')
const runtimeCss = readFileSync(path.join(here, 'widget-runtime.css'), 'utf8')

// Face rgb(0 0 128); ink white at 60%. Plus-lighter: 153 153 255.
// Source-over: 153 153 204, which is what an isolated group yields.
const TOKENS = `
:root {
  --z-layer-below: -1;
  --z-layer-default: 0;
  --a63-widget-background-color: rgb(0 0 128);
  --a63-widget-background-image: none;
  --a63-widget-rim-width: 0px;
}
html, body { margin: 0; background: rgb(0 0 128); }
.probe-card { inline-size: 120px; block-size: 60px; display: flex; }
.probe-ink {
  inline-size: 40px;
  block-size: 40px;
  background: rgb(255 255 255 / 0.6);
  mix-blend-mode: plus-lighter;
}
`

const ink = createElement('div', { className: 'probe-ink' })

const SLOTS = {
  content: renderToStaticMarkup(
    createElement(WidgetHostContentTransition, { children: ink, contentKey: 'resting' })
  ),
  title: renderToStaticMarkup(
    createElement(WidgetHostTitleTransition, { children: ink, contentKey: 'resting' })
  ),
}

const documentHtml = `<!doctype html>
<html>
  <head>
    <style>${TOKENS}</style>
    <style>${surfaceCss}</style>
    <style>${runtimeCss}</style>
  </head>
  <body>
    ${Object.entries(SLOTS)
      .map(
        ([name, slot]) => `
      <div class="a63-WidgetSurface probe-card" data-probe="${name}">
        <div class="a63-WidgetSurface-face a63-WidgetSurface-body">${slot}</div>
      </div>`
      )
      .join('')}
  </body>
</html>`

describe('hosted widget content blends with the card face', () => {
  let browser: Browser

  beforeAll(async () => {
    const launch = { headless: true } as const
    try {
      browser = await chromium.launch(launch)
    } catch {
      browser = await chromium.launch({ ...launch, channel: 'chrome' })
    }
  }, 30_000)

  afterAll(async () => {
    await browser?.close()
  })

  it.each(Object.keys(SLOTS))('a resting %s transition is not an isolated group', async name => {
    const page = await browser.newPage({ viewport: { width: 200, height: 200 } })
    await page.setContent(documentHtml, { waitUntil: 'domcontentloaded' })
    const ink = page.locator(`[data-probe="${name}"] .probe-ink`)
    const png = await ink.screenshot()
    const pixel = await centerPixel(page, png)
    await page.close()

    expect(pixel).toEqual([153, 153, 255])
  })
})

async function centerPixel(page: Page, png: Buffer): Promise<number[]> {
  return page.evaluate(async base64 => {
    const image = new Image()
    image.src = `data:image/png;base64,${base64}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('no 2d context')
    context.drawImage(image, 0, 0)
    const data = context.getImageData(image.width >> 1, image.height >> 1, 1, 1).data
    return [data[0] ?? 0, data[1] ?? 0, data[2] ?? 0]
  }, png.toString('base64'))
}
