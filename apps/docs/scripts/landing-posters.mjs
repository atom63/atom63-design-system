/**
 * Draws the pictures the homepage shows before its two controls are modelled, and where there is no
 * WebGL: each look's knob at its own place on the scale, and its switch at both ends. They come from
 * the same code as the live ones (src/components/landing/knob/scene.ts). Run it after changing that:
 *
 *   node scripts/landing-posters.mjs
 */
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'public/landing')
const server = await createServer({ logLevel: 'error', root, server: { port: 0 } })
await server.listen()
const [url] = server.resolvedUrls?.local ?? []
if (!url) throw new Error('Vite did not start')

// Software WebGL, so the pictures are the same on every machine.
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ deviceScaleFactor: 2 })
  await page.goto(url, { waitUntil: 'load' })
  const pictures = await page.evaluate(async () => {
    const at = '/src/components/landing/knob'
    const { LOOKS, knobAngle, knobPoster, switchPoster } = await import(`${at}/looks.ts`)
    const { drawControl, SWITCH_RATIO } = await import(`${at}/scene.ts`)
    await document.fonts.load('600 12px "Geist Mono"')
    const draw = (look, state, width, height) => {
      const canvas = document.createElement('canvas')
      Object.assign(canvas.style, {
        height: `${height}px`,
        left: '0',
        position: 'fixed',
        top: '0',
        width: `${width}px`,
      })
      document.body.append(canvas)
      // Terminal is used as a stencil, so only its alpha counts.
      if (!drawControl(canvas, look, state, '#000')) throw new Error('No WebGL')
      const data = canvas.toDataURL('image/webp', 0.86)
      canvas.remove()
      return data
    }
    return LOOKS.flatMap(({ id }, index) => [
      [knobPoster(id), draw(id, { control: 'knob', value: knobAngle(index) }, 300, 300)],
      ...[false, true].map(on => [
        switchPoster(id, on),
        draw(id, { control: 'switch', value: on ? 1 : -1 }, 250, 250 * SWITCH_RATIO),
      ]),
    ])
  })
  await mkdir(out, { recursive: true })
  for (const [name, data] of pictures) {
    await writeFile(path.join(root, 'public', name), Buffer.from(data.split(',')[1], 'base64'))
  }
  console.log(`${pictures.length} pictures in ${path.relative(process.cwd(), out)}`)
} finally {
  await browser.close()
  await server.close()
}
