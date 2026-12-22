/**
 * Carries the built scripts to the file as one picture. An agent that sends each script through
 * `use_figma` has to write out every character of it (about a million for the whole file) and
 * loses some on the way. A picture goes up by `upload_assets` byte for byte instead: the scripts
 * are its pixels, and a short snippet run in the file reads them back and runs one by name.
 *
 * The PNG's pixel data is stored, not compressed, so the snippet needs no inflate.
 */
import { crc32, deflateSync } from 'node:zlib'

const WIDTH = 1024

const chunk = (type, data) => {
  const out = Buffer.alloc(data.length + 12)
  out.writeUInt32BE(data.length, 0)
  out.write(type, 4, 'latin1')
  data.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, data.length + 8)), data.length + 8)
  return out
}

/**
 * `{ file: text or bytes }` as an RGB PNG: the length of a JSON table of contents in the first
 * four bytes, the table (`file → [start, length]`), then the files.
 */
export function carrierPng(files) {
  const toc = {}
  const blobs = []
  let at = 0
  for (const [file, content] of Object.entries(files)) {
    const blob = Buffer.from(content)
    toc[file] = [at, blob.length]
    blobs.push(blob)
    at += blob.length
  }
  const head = Buffer.from(JSON.stringify(toc))
  const length = Buffer.alloc(4)
  length.writeUInt32BE(head.length, 0)
  const data = Buffer.concat([length, head, ...blobs])
  const row = WIDTH * 3
  const height = Math.ceil(data.length / row)
  const pixels = Buffer.alloc(row * height)
  data.copy(pixels)
  const raw = Buffer.alloc((row + 1) * height)
  for (let y = 0; y < height; y++) pixels.copy(raw, y * (row + 1) + 1, y * row, (y + 1) * row)
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(WIDTH, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 0 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

/** Runs in the file: `{ names, bytes(file), text(file) }` of a carrier picture's bytes. */
export function readCarrier(bytes) {
  const u32 = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0
  const width = u32(bytes, 16)
  const height = u32(bytes, 20)
  const row = width * 3
  const zlib = []
  for (let at = 8; at < bytes.length; at += u32(bytes, at) + 12)
    if (String.fromCharCode(...bytes.subarray(at + 4, at + 8)) === 'IDAT')
      zlib.push(bytes.subarray(at + 8, at + 8 + u32(bytes, at)))
  const stream = new Uint8Array(zlib.reduce((n, z) => n + z.length, 0))
  let end = 0
  for (const z of zlib) {
    stream.set(z, end)
    end += z.length
  }
  const raw = new Uint8Array((row + 1) * height)
  let to = 0
  for (let at = 2, last = 0; !last;) {
    if (stream[at] > 1) throw new Error('The carrier was compressed again on the way')
    last = stream[at]
    const n = stream[at + 1] | (stream[at + 2] << 8)
    raw.set(stream.subarray(at + 5, at + 5 + n), to)
    to += n
    at += 5 + n
  }
  const pixels = new Uint8Array(row * height)
  for (let y = 0; y < height; y++)
    pixels.set(raw.subarray(y * (row + 1) + 1, (y + 1) * (row + 1)), y * row)
  const decode = part => {
    let text = ''
    for (let i = 0; i < part.length; i += 8192)
      text += String.fromCharCode(...part.subarray(i, i + 8192))
    return decodeURIComponent(escape(text))
  }
  const start = 4 + u32(pixels, 0)
  const toc = JSON.parse(decode(pixels.subarray(4, start)))
  const part = file => {
    if (!toc[file]) throw new Error(`Not in the carrier: ${file}`)
    return pixels.slice(start + toc[file][0], start + toc[file][0] + toc[file][1])
  }
  return { names: Object.keys(toc), bytes: part, text: file => decode(part(file)) }
}
