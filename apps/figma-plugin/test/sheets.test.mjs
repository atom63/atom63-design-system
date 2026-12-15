import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildScripts } from '../scripts/build.mjs'
import { buildSheetScripts, buildSpecScripts, SHEET_CHARS } from '../scripts/build-sheets.mjs'
import { drafts, parseTarget, snippet } from '../scripts/feedback.mjs'
import { loadTable, SHEETS } from '../src/sheets.mjs'
import { buildSpec } from '../src/spec.mjs'
import { buildSpecSheet, SPECS } from '../src/spec-sheets.mjs'
import { fakeFigma as fakeFile } from './fake-figma.mjs'

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor

/** The file's token variables, as the token sync writes them (see bundle.test.mjs). */
async function syncedVariables() {
  const { figma } = fakeFile()
  globalThis.figma = figma
  for (const [file, code] of await buildScripts(buildSpec()))
    if (file === '00-engine.js' || file.endsWith('-sync.js'))
      await new AsyncFunction('figma', code)(figma)
  return figma.variables
}
const variables = await syncedVariables()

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
      boundVariables: {},
      setBoundVariable(field, variable) {
        if (variable.resolvedType !== 'FLOAT') throw new Error(`${field}: not a number variable`)
        n.boundVariables[field] = { type: 'VARIABLE_ALIAS', id: variable.id }
      },
      modes: {},
      setExplicitVariableModeForCollection(collection, modeId) {
        if (!collection.modes.some(m => m.modeId === modeId)) throw new Error('unknown mode')
        n.modes[collection.name] = modeId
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
    variables,
    base64Decode: text => new Uint8Array(Buffer.from(text, 'base64')),
  }
}

const scripts = await buildSheetScripts(SHEETS)

test('every sheet script fits a use_figma call an agent can read', () => {
  for (const [file, text] of scripts)
    assert.ok(text.length <= SHEET_CHARS, `${file}: ${text.length} chars`)
})

test('each component draws every cell once per look', async () => {
  let bound = 0
  for (const name of SHEETS) {
    const figma = fakeFigma()
    // The stored drawer runs through `new Function`, which sees globals only, as in Figma.
    globalThis.figma = figma
    await new AsyncFunction('figma', scripts[0][1])(figma)
    for (const [file, text] of scripts.filter(([f]) => f.startsWith(`${name}-`))) {
      const result = await new AsyncFunction('figma', text)(figma)
      assert.deepEqual(result.failedFonts, [], file)
      // Every value bound to a variable is the value the cell holds in the board's look.
      assert.deepEqual(result.variables.mismatched, [], file)
      bound += result.variables.bound
    }
    const table = loadTable(name)
    const tiles = []
    const walk = n => {
      // A tile's name is its address, then what it draws as literals (` — literal: …`).
      if (n.name.startsWith(`${name} · `)) tiles.push(n.name.replace(/ — literal: .*$/, ''))
      n.children.forEach(walk)
    }
    walk(figma.root)
    const expected = table.looks.flatMap(look =>
      Object.keys(table.cells).map(id => `${name} · ${id} · ${look}`)
    )
    assert.deepEqual(tiles.toSorted(), expected.toSorted(), name)
    for (const tile of tiles) assert.ok(parseTarget(tile)?.cell, tile)
  }
  assert.ok(bound > 1000, `only ${bound} values bound`)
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

test('every component has a spec sheet, every row named by its spec entry', async () => {
  const specs = await buildSpecScripts(SPECS)
  const figma = fakeFigma()
  globalThis.figma = figma
  await new AsyncFunction('figma', scripts[0][1])(figma)
  for (const [file, text] of specs) {
    assert.ok(text.length <= SHEET_CHARS, `${file}: ${text.length} chars`)
    await new AsyncFunction('figma', text)(figma)
  }
  const rows = []
  const boards = []
  const walk = n => {
    if (n.name.startsWith('a63-spec/')) boards.push(n.name)
    if (/ · spec\//.test(n.name)) rows.push(n.name)
    n.children.forEach(walk)
  }
  walk(figma.root)
  assert.deepEqual(boards.toSorted(), SPECS.map(name => `a63-spec/${name}/spec`).toSorted())
  for (const name of SPECS) {
    const sheet = buildSpecSheet(name)
    const expected = [
      `${name} · spec/intent`,
      ...sheet.sections.flatMap(s => s.rows.map(r => `${name} · spec/${s.id}/${r.key}`)),
    ]
    assert.deepEqual(rows.filter(r => r.startsWith(`${name} · `)).toSorted(), expected.toSorted())
    // Every part, state and outcome of the spec has a row.
    const spec = sheet.sections.map(s => s.id)
    for (const id of ['anatomy', 'states', 'outcomes'])
      assert.ok(spec.includes(id), `${name} ${id}`)
  }
  for (const row of rows) assert.ok(parseTarget(row)?.spec, row)
  // Redrawing replaces a board instead of adding another.
  await new AsyncFunction('figma', specs[0][1])(figma)
  const again = []
  const count = n => {
    if (n.name.startsWith('a63-spec/')) again.push(n.name)
    n.children.forEach(count)
  }
  count(figma.root)
  assert.equal(again.length, SPECS.length)
})

test('feedback maps a comment on a spec row to a draft with the spec entry', () => {
  const names = { '2:1': 'popover · spec/states/open', '2:2': 'popover · spec/intent' }
  const comments = {
    comments: [
      { id: 'a', message: 'open should also say focus moves', position: { nodeId: '2:1' } },
      { id: 'b', message: 'intent is vague', position: { nodeId: '2:2' } },
    ],
  }
  const out = drafts(comments, names)
  assert.match(out[0].title, /^popover: .*\(spec states\/open\)$/)
  assert.match(out[0].body, /components\/popover\/component\.json`, `\/states\/open`/)
  assert.match(out[0].body, /"drawn": "structure"/)
  assert.match(out[1].body, /non-modal panel/)
})
