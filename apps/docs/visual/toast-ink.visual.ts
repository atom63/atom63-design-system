import { expect, test } from '@playwright/test'
import { openSet, SHOOT_TIMEOUT } from './theme-review'

/*
 * The words of an inverse toast, its icon and its button on one line. Read from the pixels: a
 * browser rounds where it paints a line of text, so letters stood 1.6px above an icon whose box was
 * level with theirs, and no check of the boxes (`optical.ts`) could tell.
 */

const SCALE = 4
test.use({ deviceScaleFactor: SCALE })

/** How far the first capital of each text stands below the middle of its toast, in CSS px. */
const CAPITALS_OFF = `async ({ index, left, shot, top }) => {
  const image = new Image()
  image.src = 'data:image/png;base64,' + shot
  await image.decode()
  const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height })
  const pen = canvas.getContext('2d')
  pen.drawImage(image, 0, 0)
  const toast = document.querySelectorAll('.a63-Toast--inverse')[index]
  const { top: start, height } = toast.getBoundingClientRect()
  const off = {}
  const texts = toast.querySelector('[data-description]') ? '[data-button]' : '[data-title], [data-button]'
  for (const element of toast.querySelectorAll(texts)) {
    const letter = document.createRange()
    letter.setStart(element.firstChild, 0)
    letter.setEnd(element.firstChild, 1)
    const box = letter.getBoundingClientRect()
    const y = Math.round((box.top - top) * ${SCALE})
    const width = Math.round(box.width * ${SCALE})
    const { data, height: rows } = pen.getImageData(
      Math.round((box.left - left) * ${SCALE}), y, width, Math.round(box.height * ${SCALE})
    )
    const inked = []
    for (let row = 0; row < rows; row++)
      for (let column = 0; column < width; column++)
        if (Math.abs(data[(row * width + column) * 4 + 1] - data[1]) > 90) { inked.push(row); break }
    const middle = top + (y + (inked[0] + inked.at(-1) + 1) / 2) / ${SCALE}
    off[element.textContent] = middle - (start + height / 2)
  }
  const icon = toast.querySelector('[data-icon] svg')?.getBoundingClientRect()
  if (icon) off.icon = icon.top + icon.height / 2 - (start + height / 2)
  return off
}`

test('the words, the icon and the button of an inverse toast are on one line', async ({ page }) => {
  test.setTimeout(SHOOT_TIMEOUT)
  await openSet(page, 'Components', 'Light')
  // A window as tall as the set is more than a canvas holds at this scale.
  await page.setViewportSize({ height: 900, width: 1600 })
  const toasts = page.locator('.a63-Toast--inverse')
  const names = await page.evaluate<string[]>(
    `[...document.querySelectorAll('.a63-Toast--inverse')].map(
      toast => toast.closest('[data-a63-theme]').dataset.a63Theme + ', ' + toast.textContent
    )`
  )
  expect(names.length).toBeGreaterThan(0)
  for (const [index, name] of names.entries()) {
    await toasts.nth(index).scrollIntoViewIfNeeded()
    const box = await toasts.nth(index).boundingBox()
    if (!box) throw new Error(`${name} is not drawn`)
    const clip = {
      height: Math.ceil(box.height) + 2,
      width: Math.ceil(box.width) + 2,
      x: Math.floor(box.x),
      y: Math.floor(box.y),
    }
    const shot = (await page.screenshot({ clip })).toString('base64')
    const off = await page.evaluate<Record<string, number>>(
      `(${CAPITALS_OFF})(${JSON.stringify({ index, left: clip.x, shot, top: clip.y })})`
    )
    for (const [part, distance] of Object.entries(off))
      expect.soft(Math.abs(distance), `${name}: ${part}`).toBeLessThan(0.8)
  }
})
