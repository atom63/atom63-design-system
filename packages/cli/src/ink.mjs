/**
 * Ink spacing: measure the gaps between what is drawn in a screenshot, not
 * between the boxes that hold it. A text row carries half-leading above and
 * below its glyphs, an icon carries padding inside its box and a slider
 * carries a hit area, so two boxes set 16px apart can read 24px apart. The
 * spacing hierarchy (--a63-spacing-*) is measured ink to ink, and this is
 * the measuring tape: `atom63 spacing <screenshot.png>`.
 *
 * The screenshot is read with no dependency: an 8-bit, non-interlaced PNG
 * (what browsers and Playwright write), greyscale, RGB or RGBA, decoded with
 * node:zlib. The background is the most common colour in the image; a pixel
 * is ink when any channel differs from it by more than the threshold. Crop
 * the screenshot to one surface, so a panel's own fill does not count as ink.
 */
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

import { AtomError } from './core.mjs'

/** The whole steps a gap should land on, in CSS px: the hierarchy, then page steps. */
export const ladder = [4, 8, 16, 24, 32, 48, 64]

/** How far a measured gap may sit from its step and still read as that step. */
export const tolerance = 2

const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

/** Decode a PNG buffer to { width, height, channels, pixels } with 8-bit samples. */
export function decodePng(buffer) {
  if (buffer.length < 8 || !buffer.subarray(0, 8).equals(signature)) {
    throw new AtomError('spacing.unreadable_image', 'Not a PNG file.')
  }
  let offset = 8
  let header
  const data = []
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset)
    const type = buffer.toString('latin1', offset + 4, offset + 8)
    const body = buffer.subarray(offset + 8, offset + 8 + length)
    if (type === 'IHDR') {
      header = {
        width: body.readUInt32BE(0),
        height: body.readUInt32BE(4),
        depth: body[8],
        colorType: body[9],
        interlace: body[12],
      }
    } else if (type === 'IDAT') {
      data.push(body)
    } else if (type === 'IEND') {
      break
    }
    offset += 12 + length
  }
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[header?.colorType]
  if (!header || header.depth !== 8 || header.interlace !== 0 || !channels) {
    throw new AtomError(
      'spacing.unreadable_image',
      'Only 8-bit, non-interlaced greyscale, RGB or RGBA PNGs are read; save the screenshot from a browser or Playwright.'
    )
  }
  const { width, height } = header
  const raw = inflateSync(Buffer.concat(data))
  const stride = width * channels
  const pixels = new Uint8Array(height * stride)
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)]
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    const row = y * stride
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? pixels[row + x - channels] : 0
      const up = y > 0 ? pixels[row - stride + x] : 0
      const upLeft = y > 0 && x >= channels ? pixels[row - stride + x - channels] : 0
      let predictor = 0
      if (filter === 1) predictor = left
      else if (filter === 2) predictor = up
      else if (filter === 3) predictor = (left + up) >> 1
      else if (filter === 4) {
        const estimate = left + up - upLeft
        const toLeft = Math.abs(estimate - left)
        const toUp = Math.abs(estimate - up)
        const toUpLeft = Math.abs(estimate - upLeft)
        predictor = toLeft <= toUp && toLeft <= toUpLeft ? left : toUp <= toUpLeft ? up : upLeft
      }
      pixels[row + x] = (line[x] + predictor) & 0xff
    }
  }
  return { width, height, channels, pixels }
}

/** RGBA of one pixel, whatever the channel layout. */
function rgba({ channels, pixels }, index) {
  const at = index * channels
  if (channels === 1) return [pixels[at], pixels[at], pixels[at], 255]
  if (channels === 2) return [pixels[at], pixels[at], pixels[at], pixels[at + 1]]
  if (channels === 3) return [pixels[at], pixels[at + 1], pixels[at + 2], 255]
  return [pixels[at], pixels[at + 1], pixels[at + 2], pixels[at + 3]]
}

/** The nearest ladder step to a gap in CSS px, and whether it lands within tolerance. */
export function nearestStep(gap) {
  const step = ladder.reduce((best, candidate) =>
    Math.abs(candidate - gap) < Math.abs(best - gap) ? candidate : best
  )
  return { step, onLadder: Math.abs(step - gap) <= tolerance }
}

/**
 * Measure the ink bands of an image along one axis.
 * axis 'y' stacks rows (vertical rhythm); 'x' lays out columns (a row of items).
 * scale is device pixels per CSS px (2 for a 2x screenshot). Gaps no wider
 * than `bridge` CSS px are closed first, so the dot of an i or the gap
 * between two strokes of a glyph does not split a line of text.
 */
export function measureInk(image, { axis = 'y', scale = 1, threshold = 32, bridge = 2 } = {}) {
  const { width, height } = image
  const counts = new Map()
  for (let index = 0; index < width * height; index += 1) {
    const key = rgba(image, index).join(',')
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const background = [...counts.entries()]
    .reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0]
    .split(',')
    .map(Number)

  const length = axis === 'y' ? height : width
  const inked = new Array(length).fill(false)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = rgba(image, y * width + x)
      if (pixel.some((value, channel) => Math.abs(value - background[channel]) > threshold)) {
        inked[axis === 'y' ? y : x] = true
      }
    }
  }

  let bands = []
  for (let position = 0; position < length; position += 1) {
    if (!inked[position]) continue
    const last = bands.at(-1)
    if (last && last.end === position) last.end = position + 1
    else bands.push({ start: position, end: position + 1 })
  }
  const bridgePx = bridge * scale
  bands = bands.reduce((merged, band) => {
    const last = merged.at(-1)
    if (last && band.start - last.end <= bridgePx) last.end = band.end
    else merged.push({ ...band })
    return merged
  }, [])

  const css = value => Math.round((value / scale) * 2) / 2
  const gaps = bands.slice(1).map((band, index) => {
    const gap = css(band.start - bands[index].end)
    return { between: [index + 1, index + 2], gap, ...nearestStep(gap) }
  })
  return {
    axis,
    scale,
    size: { width: css(width), height: css(height) },
    background: `rgba(${background.join(', ')})`,
    bands: bands.map((band, index) => ({
      band: index + 1,
      start: css(band.start),
      end: css(band.end),
      size: css(band.end - band.start),
    })),
    gaps,
    edges:
      bands.length > 0
        ? { before: css(bands[0].start), after: css(length - bands.at(-1).end) }
        : null,
    offLadder: gaps.filter(gap => !gap.onLadder).length,
  }
}

/** The `atom63 spacing` command: read a screenshot and measure its ink gaps. */
export function spacing(file, { axis = 'y', scale = 1 } = {}) {
  let buffer
  try {
    buffer = readFileSync(file)
  } catch {
    throw new AtomError('spacing.unreadable_image', `Cannot read "${file}".`)
  }
  return {
    type: 'spacing.measure',
    data: { file, ladder, tolerance, ...measureInk(decodePng(buffer), { axis, scale }) },
  }
}
