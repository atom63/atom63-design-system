import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildSheetScripts, SHEET_CHARS } from '../scripts/build-sheets.mjs'
import { drafts, parseTarget, snippet } from '../scripts/feedback.mjs'
import { loadTable, SHEETS } from '../src/sheets.mjs'

/** Just enough of the plugin API to run a sheet script and read back the layer names. */
function fakeFigma() {
  let id = 0
  const node = (type, layout = false) => {
    const n = {
      type,
      id: `${++id}:1`,
      name: '',
      children: [],
      x: 0,
      y: 0,
      width: 10,
      height: 10,
      layoutMode: layout ? 'HORIZONTAL' : 'NONE',
      appendChild(c) {
        if (c.parent) c.parent.children = c.parent.children.filter(k => k !== c)
        c.parent = n
        n.children.push(c)
      },
      insertChild(i, c) {
        n.appendChild(c)
        n.children.splice(i, 0, n.children.pop())
      },
      rescale(scale) {
        n.width *= scale
        n.height *= scale
      },
      remove() {
        if (n.parent) n.parent.children = n.parent.children.filter(k => k !== n)
      },
      resize(w, h) {
        n.width = w
        n.height = h
      },
    }
    return n
  }
  const root = node('DOCUMENT')
  const data = new Map()
  root.setSharedPluginData = (ns, key, value) => data.set(`${ns}/${key}`, value)
  root.getSharedPluginData = (ns, key) => data.get(`${ns}/${key}`) ?? ''
  root.appendChild(node('PAGE'))
  return {
    root,
    createPage() {
      const p = node('PAGE')
      root.appendChild(p)
      return p
    },
    async setCurrentPageAsync(p) {
      this.currentPage = p
    },
    createText: () => node('TEXT'),
    createEllipse: () => node('ELLIPSE'),
    createFrame: () => node('FRAME'),
    createAutoLayout: (d, props) =>
      Object.assign(node('FRAME', true), typeof d === 'object' ? d : props || {}),
    async loadFontAsync() {},
    base64Decode: text => new Uint8Array(Buffer.from(text, 'base64')),
  }
}

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor
const scripts = await buildSheetScripts(SHEETS)

test('every sheet script fits a use_figma call an agent can read', () => {
  for (const [file, text] of scripts)
    assert.ok(text.length <= SHEET_CHARS, `${file}: ${text.length} chars`)
})

test('each component draws every cell once per look', async () => {
  for (const name of SHEETS) {
    const figma = fakeFigma()
    // The stored drawer runs through `new Function`, which sees globals only, as in Figma.
    globalThis.figma = figma
    await new AsyncFunction('figma', scripts[0][1])(figma)
    for (const [file, text] of scripts.filter(([f]) => f.startsWith(`${name}-`))) {
      const result = await new AsyncFunction('figma', text)(figma)
      assert.deepEqual(result.failedFonts, [], file)
    }
    const table = loadTable(name)
    const tiles = []
    const walk = n => {
      if (n.name.startsWith(`${name} · `)) tiles.push(n.name)
      n.children.forEach(walk)
    }
    walk(figma.root)
    const expected = table.looks.flatMap(look =>
      Object.keys(table.cells).map(id => `${name} · ${id} · ${look}`)
    )
    assert.deepEqual(tiles.toSorted(), expected.toSorted(), name)
    for (const tile of tiles) assert.ok(parseTarget(tile)?.cell, tile)
  }
})

test('a sheet script refuses to run against another drawer', async () => {
  const figma = fakeFigma()
  const [, text] = scripts.find(([f]) => f === 'radio-01.js')
  await assert.rejects(new AsyncFunction('figma', text)(figma), /00-drawer\.js/)
})

test('feedback maps a comment on a tile to a draft with the cell values', () => {
  const names = {
    '1:2': 'button · primary/md/default/neutral/hover · aqua/blue/dark',
    '1:3': 'a63-sheet/switch/default/blue/light',
    '1:4': null,
  }
  const comments = {
    comments: [
      { id: 'a', message: 'hover too dark', position: { nodeId: '1:2' } },
      { id: 'b', message: 'agree', parentId: 'a', position: { nodeId: '1:2' } },
      { id: 'c', message: 'track looks thin', position: { nodeId: '1:3' } },
      { id: 'd', message: 'stray', position: { nodeId: '1:4' } },
    ],
  }
  const out = drafts(comments, names, { fileKey: 'KEY' })
  assert.deepEqual(
    out.map(d => d.kind),
    ['draft', 'draft', 'unmapped']
  )
  assert.match(out[0].title, /^button: hover too dark \(primary\/md\/default\/neutral\/hover\)$/)
  assert.match(out[0].body, /> agree/)
  assert.match(out[0].body, /"root"/)
  assert.match(out[1].title, /default\/blue\/light/)
  assert.match(snippet(['1:2']), /getNodeByIdAsync/)
})
