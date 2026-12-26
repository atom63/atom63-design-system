/**
 * The Figma side of a review sheet (see src/sheets.mjs): draws boards of box trees on the
 * component's page. Runs inside use_figma; `figma` is the plugin API global. Each top-level node
 * it draws is named `a63-sheet/<component>/<what>` and is replaced on the next run, so a sheet is
 * regenerated, never edited. Tiles are named `<component> · <cell id> · <look>`, the address a
 * comment on a tile is mapped back to.
 */

import { inflateSync, strFromU8 } from 'fflate'

const PREFIX = 'a63-sheet/'
const GAP = 64
const LABEL_W = 220
const UI = { family: 'Inter', style: 'Regular' }
const UI_BOLD = { family: 'Inter', style: 'Semi Bold' }
const INK = { r: 0.09, g: 0.09, b: 0.1 }
const MUTED = { r: 0.42, g: 0.42, b: 0.45 }

// The token variables (see src/bindings.mjs): name → variable, id → variable, collection id →
// collection, loaded once per run; `modes` is the board being drawn's collection id → mode id.
const vars = { byName: new Map(), byId: new Map(), collections: new Map(), modes: new Map() }
const stats = { bound: 0, literal: 0, mismatched: [] }

async function loadVariables() {
  vars.byName.clear()
  vars.byId.clear()
  vars.collections.clear()
  for (const c of await figma.variables.getLocalVariableCollectionsAsync())
    vars.collections.set(c.id, c)
  for (const v of await figma.variables.getLocalVariablesAsync()) {
    const c = vars.collections.get(v.variableCollectionId)
    vars.byId.set(v.id, v)
    if (c) vars.byName.set(`${c.name}/${v.name}`, v)
  }
}

/** A variable's value in the board's modes, following aliases. */
function resolve(variable, depth = 0) {
  const c = vars.collections.get(variable.variableCollectionId)
  if (!c || depth > 20) return undefined
  const value = variable.valuesByMode[vars.modes.get(c.id) ?? c.defaultModeId]
  if (value && value.type === 'VARIABLE_ALIAS') {
    const target = vars.byId.get(value.id)
    return target && resolve(target, depth + 1)
  }
  return value
}

/** The variable `name` where it resolves to `expected` in the board's modes. */
function boundVariable(name, matches) {
  const v = name && vars.byName.get(name)
  if (!v) return undefined
  if (matches(resolve(v))) return v
  stats.mismatched.push(name)
  return undefined
}

const paint = (palette, index) => {
  const c = index === undefined ? undefined : palette[index]
  if (!c) return []
  const literal = { type: 'SOLID', color: { r: c[0], g: c[1], b: c[2] }, opacity: c[3] }
  const close = (x, y) => Math.abs(x - y) < 0.003
  const v = boundVariable(
    c[4],
    value =>
      value &&
      close(value.r, c[0]) &&
      close(value.g, c[1]) &&
      close(value.b, c[2]) &&
      close(value.a ?? 1, c[3])
  )
  if (!v) {
    stats.literal++
    return [literal]
  }
  stats.bound++
  return [
    figma.variables.setBoundVariableForPaint(
      { type: 'SOLID', color: literal.color, opacity: 1 },
      'color',
      v
    ),
  ]
}

const FIELDS = {
  r: ['topLeftRadius', 'topRightRadius', 'bottomRightRadius', 'bottomLeftRadius'],
  px: ['paddingLeft', 'paddingRight'],
  py: ['paddingTop', 'paddingBottom'],
  gap: ['itemSpacing'],
  sw: ['strokeWeight'],
}
/** Binds a box's radius, padding, gap and border width to the variables its tile names. */
function bindNumbers(f, box) {
  for (const [key, name] of Object.entries(box.bind || {})) {
    const fields = FIELDS[key]
    if (!fields || (key !== 'r' && key !== 'sw' && f.layoutMode === 'NONE')) continue
    const now = box[key]
    const v = boundVariable(
      name,
      value => typeof value === 'number' && Math.abs(value - now) < 0.01
    )
    if (!v) continue
    for (const field of fields) f.setBoundVariable(field, v)
    stats.bound++
  }
}
/** Gradient layers (topmost first, as CSS lists them) as Figma paints, bottom first. */
const gradientPaints = layers =>
  (layers || [])
    .map(g => ({
      type: g.t === 'R' ? 'GRADIENT_RADIAL' : 'GRADIENT_LINEAR',
      gradientTransform: g.m,
      gradientStops: g.st.map(([position, r, gr, b, a]) => ({
        position,
        color: { r, g: gr, b, a },
      })),
    }))
    .reverse()
const onDark = palette => index => {
  const c = palette[index]
  return c && 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] < 0.4
}

async function loadFonts(boards) {
  const fonts = new Map([
    ['Inter|Regular', UI],
    ['Inter|Semi Bold', UI_BOLD],
  ])
  const visit = box => {
    if (box.shape === 'text') {
      const font = { family: box.font || 'Inter', style: box.wt || 'Regular' }
      fonts.set(`${font.family}|${font.style}`, font)
    }
    for (const child of box.k || []) visit(child)
  }
  for (const box of boards) visit(box)
  const failed = []
  for (const font of fonts.values()) {
    try {
      await figma.loadFontAsync(font)
    } catch (error) {
      failed.push(`${font.family} ${font.style}`)
    }
  }
  return failed
}

function uiText(characters, { size = 12, bold = false, color = INK, width } = {}) {
  const t = figma.createText()
  t.fontName = bold ? UI_BOLD : UI
  t.fontSize = size
  t.characters = characters
  t.fills = [{ type: 'SOLID', color }]
  if (width) {
    t.textAutoResize = 'HEIGHT'
    t.resize(width, t.height)
  }
  return t
}

/** Restores what the build packed away: shape names and the defaults it dropped. */
function unpack(packed, ctx) {
  const shape = { T: 'text', I: 'icon', S: 'spinner' }[packed.shape] || 'box'
  const defaults = shape === 'text' ? ctx.defaults.text : shape === 'box' ? ctx.defaults.box : {}
  const box = Object.assign({}, defaults, packed)
  for (const k of Object.keys(box)) if (box[k] === '_') delete box[k]
  const out = Object.assign({}, box, { shape })
  if (shape === 'text') {
    out.c = box.c || ctx.label
    out.font = box.font || ctx.font
    out.wt = box.wt || 'Medium'
  }
  if (shape === 'box') {
    out.lay = box.lay || 'row'
    if (box.ring) out.ring = { c: box.ring[0], w: box.ring[1], o: box.ring[2] }
  }
  if (box.k) out.k = box.k.map(k => unpack(k, ctx))
  return out
}

/** One box tree as Figma nodes. */
function drawBox(box, palette) {
  if (box.shape === 'text') {
    const t = figma.createText()
    t.fontName = { family: box.font || 'Inter', style: box.wt || 'Regular' }
    t.fontSize = box.z || 13
    if (box.lh) t.lineHeight = { unit: 'PIXELS', value: box.lh }
    t.characters = box.c
    t.fills = paint(palette, box.f)
    if (box.u) t.textDecoration = 'UNDERLINE'
    if (box.st) t.textDecoration = 'STRIKETHROUGH'
    if (box.o !== undefined) t.opacity = box.o
    if (box.lit) t.name = `${box.c} — literal: ${box.lit}`
    return t
  }
  if (box.shape === 'icon') {
    const e = figma.createEllipse()
    const d = Math.round(box.w * 0.75)
    e.resize(d, d)
    e.fills = []
    e.strokes = paint(palette, box.s)
    e.strokeWeight = 1.5
    if (box.o !== undefined) e.opacity = box.o
    e.name = 'icon (placeholder)'
    return e
  }
  if (box.shape === 'spinner') {
    const e = figma.createEllipse()
    e.resize(box.w, box.h)
    e.fills = paint(palette, box.f)
    e.arcData = { startingAngle: 0, endingAngle: Math.PI * 1.5, innerRadius: 0.78 }
    e.name = 'spinner'
    return e
  }
  const f =
    box.lay === 'abs'
      ? figma.createFrame()
      : figma.createAutoLayout(box.lay === 'col' ? 'VERTICAL' : 'HORIZONTAL')
  f.name = box.lit ? `${box.n || 'box'} — literal: ${box.lit}` : box.n || 'box'
  f.clipsContent = Boolean(box.clip)
  if (box.lay !== 'abs') {
    f.primaryAxisAlignItems = box.al || 'CENTER'
    f.counterAxisAlignItems = box.ca || 'CENTER'
    f.paddingLeft = f.paddingRight = box.px || 0
    f.paddingTop = box.pt ?? (box.py || 0)
    f.paddingBottom = box.pb ?? (box.py || 0)
    f.itemSpacing = box.gap || 0
  }
  if (box.w !== undefined || box.h !== undefined) f.resize(box.w || 1, box.h || 1)
  if (box.lay !== 'abs') {
    f.primaryAxisSizingMode =
      box.lay === 'col'
        ? box.h === undefined
          ? 'AUTO'
          : 'FIXED'
        : box.w === undefined
          ? 'AUTO'
          : 'FIXED'
    f.counterAxisSizingMode =
      box.lay === 'col'
        ? box.w === undefined
          ? 'AUTO'
          : 'FIXED'
        : box.h === undefined
          ? 'AUTO'
          : 'FIXED'
    if (box.minW) f.minWidth = box.minW
    if (box.minH) f.minHeight = box.minH
  }
  if (box.rr) {
    ;[f.topLeftRadius, f.topRightRadius, f.bottomRightRadius, f.bottomLeftRadius] = box.rr
  } else f.cornerRadius = box.r || 0
  f.fills = paint(palette, box.f).concat(gradientPaints(box.g))
  f.strokes = paint(palette, box.s)
  if (box.sb) {
    ;[f.strokeTopWeight, f.strokeRightWeight, f.strokeBottomWeight, f.strokeLeftWeight] = box.sb
  } else f.strokeWeight = box.sw || 1
  f.strokeAlign = 'INSIDE'
  if (box.dash) f.dashPattern = [4, 3]
  bindNumbers(f, box)
  if (box.o !== undefined) f.opacity = box.o
  if (box.x !== undefined) f.x = box.x
  if (box.y !== undefined) f.y = box.y
  const under = []
  for (const child of box.k || []) {
    if (child.under) {
      under.push(child)
      continue
    }
    const node = drawBox(child, palette)
    f.appendChild(node)
    if (child.abs && f.layoutMode !== 'NONE') {
      node.layoutPositioning = 'ABSOLUTE'
      node.x = child.x ?? (f.width - node.width) / 2
      node.y = child.y ?? (f.height - node.height) / 2
    }
  }
  // Layers under the content (a highlight panel, a wash), sized from the laid-out box.
  for (const child of under) {
    const node = drawBox(child, palette)
    f.insertChild(0, node)
    if (f.layoutMode !== 'NONE') node.layoutPositioning = 'ABSOLUTE'
    const pin = child.pin || { top: 0, inset: [0, 0], hp: 1 }
    const inset = Math.min(f.width * pin.inset[0], pin.inset[1])
    node.resize(Math.max(1, f.width - 2 * inset), Math.max(1, f.height * pin.hp))
    node.x = inset
    node.y = pin.top
  }
  let out = f
  if (box.ring && box.ring.o < 0) {
    // An outline drawn inside the box (a negative offset): a stroke over the content.
    const band = figma.createFrame()
    band.name = 'focus ring'
    const inset = -box.ring.o - box.ring.w
    band.resize(Math.max(1, f.width - 2 * inset), Math.max(1, f.height - 2 * inset))
    band.fills = []
    band.strokes = paint(palette, box.ring.c)
    band.strokeWeight = box.ring.w
    band.strokeAlign = 'INSIDE'
    band.cornerRadius = Math.max(0, (box.r || 0) - inset)
    f.appendChild(band)
    if (f.layoutMode !== 'NONE') band.layoutPositioning = 'ABSOLUTE'
    band.x = inset
    band.y = inset
  } else if (box.ring) out = ringAround(f, box, palette)
  if (box.sc) out.rescale(box.sc)
  if (!box.ty) return out
  // A press translation: centred in its slot, the box sits ty lower than at rest.
  const shift = figma.createAutoLayout('VERTICAL')
  shift.name = 'pressed'
  shift.fills = []
  shift.paddingTop = 2 * box.ty
  shift.appendChild(out)
  return shift
}

/** An outline at the box's offset: a band of the ring's width around it. */
function ringAround(f, box, palette) {
  // An outline at offset 0: a band of the ring's width around the box.
  const wrap = figma.createAutoLayout('HORIZONTAL')
  wrap.name = 'focus ring'
  const w = box.ring.w
  const offset = box.ring.o || 0
  // The stroke takes its own width in the layout, so it is the band; the padding is the offset.
  wrap.strokesIncludedInLayout = true
  wrap.paddingLeft = wrap.paddingRight = wrap.paddingTop = wrap.paddingBottom = offset
  wrap.cornerRadius = (box.r || 0) + w + offset
  wrap.fills = []
  wrap.strokes = paint(palette, box.ring.c)
  wrap.strokeWeight = w
  wrap.strokeAlign = 'INSIDE'
  wrap.appendChild(f)
  return wrap
}

function topLevel(page, name) {
  return page.children.filter(n => n.name === name)
}

// ---------------------------------------------------------------- hand edits

/** The page a person draws on. No script writes to it, apart from its guide. */
const HANDOFF = 'Handoff'
const MARKS = ['atom63', 'marks']
const isUnit = n => / · /.test(n.name)

/** What a node looks like, without what a token sync may change under a bound variable. */
function looks(node) {
  const paints = list =>
    Array.isArray(list)
      ? list.map(p =>
          p.boundVariables && p.boundVariables.color
            ? p.boundVariables.color.id
            : [p.type, p.color, p.opacity, p.visible, p.gradientStops, p.imageHash]
        )
      : 'mixed'
  const bound = node.boundVariables || {}
  // A border drawn on some sides only has a `figma.mixed` weight, a symbol.
  const number = key =>
    bound[key] ? 0 : typeof node[key] === 'symbol' ? 'mixed' : Math.round((node[key] || 0) * 10)
  const out = [node.type, paints(node.fills), paints(node.strokes), node.opacity, node.visible]
  if (node.type === 'TEXT')
    out.push(node.characters, node.fontSize, node.fontName, node.lineHeight, node.letterSpacing)
  else out.push(number('strokeWeight'), number('topLeftRadius'), number('bottomRightRadius'))
  if (node.layoutMode && node.layoutMode !== 'NONE')
    out.push(number('itemSpacing'), number('paddingLeft'), number('paddingTop'), node.layoutMode)
  else if (node.type !== 'TEXT') out.push(Math.round(node.width), Math.round(node.height))
  out.push((node.effects || []).length, (node.children || []).map(looks))
  return out
}

function hash(text) {
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 1000000007
  return h.toString(36)
}

/** A hash per addressed layer (tile, spec row) of a board, and one for the rest of the board. */
function marksOf(board) {
  const marks = {}
  let rest = 0
  const visit = n => {
    rest++
    if (n !== board && isUnit(n)) marks[n.name] = hash(JSON.stringify(looks(n)))
    else for (const child of n.children || []) visit(child)
  }
  visit(board)
  marks[''] = String(rest)
  return marks
}

const mark = board => board.setSharedPluginData(MARKS[0], MARKS[1], JSON.stringify(marksOf(board)))

/** The addressed layers a person changed, removed or added since the board was drawn. */
function editsOf(board) {
  const stored = board.getSharedPluginData(MARKS[0], MARKS[1])
  if (!stored) return []
  const before = JSON.parse(stored)
  const now = marksOf(board)
  return [...new Set([...Object.keys(before), ...Object.keys(now)])]
    .filter(k => before[k] !== now[k])
    .map(k => k || '(layers outside the tiles)')
}

/** Removes a board that is about to be redrawn; one a person edited moves to Handoff instead. */
async function retire(board) {
  const edits = editsOf(board)
  if (!edits.length) {
    board.remove()
    return undefined
  }
  const page = await handoffPage()
  const right = Math.max(0, ...page.children.map(n => n.x + n.width))
  page.appendChild(board)
  board.x = right + GAP
  board.y = 0
  board.name = `edited ${board.name}`
  return { board: board.name, id: board.id, edits }
}

async function handoffPage() {
  let page = figma.root.children.find(p => p.name === HANDOFF)
  if (!page) {
    page = figma.createPage()
    page.name = HANDOFF
  }
  if (page.loadAsync) await page.loadAsync()
  return page
}

/** Where the next `runEdits` call goes on, and how long one call may read. */
const EDITS_NEXT = ['atom63', 'edits-next']
const EDITS_MS = 30000

/**
 * What a person changed on the generated boards of `pages` (all by default), and what is on the
 * Handoff page. Run it before a token sync or a redraw. Reading every layer of the file takes
 * minutes, so a call stops after `ms`: call it again while `next` names a board.
 */
export async function runEdits(pages, ms = EDITS_MS) {
  const start = Date.now()
  const edited = []
  let from = figma.root.getSharedPluginData(EDITS_NEXT[0], EDITS_NEXT[1])
  // The board to go on from is gone (a page renamed or removed since): start over.
  if (from && !figma.root.children.some(p => from.startsWith(`${p.id} `))) from = ''
  let read = 0
  let next = ''
  for (const page of figma.root.children) {
    if (page.name === HANDOFF || (pages && !pages.includes(page.name))) continue
    if (from && !from.startsWith(`${page.id} `)) continue
    if (page.loadAsync) await page.loadAsync()
    const boards = page.children.filter(
      n => n.name.startsWith(PREFIX) || n.name.startsWith(SPEC_PREFIX)
    )
    const at = from ? boards.findIndex(n => from === `${page.id} ${n.id}`) : 0
    from = ''
    for (const n of boards.slice(Math.max(0, at))) {
      if (read && Date.now() - start > ms) {
        next = `${page.id} ${n.id}`
        break
      }
      read++
      const edits = editsOf(n)
      if (edits.length) edited.push({ page: page.name, board: n.name, id: n.id, edits })
    }
    if (next) break
  }
  figma.root.setSharedPluginData(EDITS_NEXT[0], EDITS_NEXT[1], next)
  const page = await handoffPage()
  return {
    edited,
    read,
    next,
    handoff: page.children.map(n => ({ id: n.id, type: n.type, name: n.name })),
  }
}

/** Where the next board goes: right of its theme's boards, below the themes drawn before it. */
function placeBoard(page, board, theme, top) {
  const boards = page.children.filter(
    n => n !== board && n.name.startsWith(PREFIX) && n.name.split('/').length === 5
  )
  const row = boards.filter(n => n.name.split('/')[2] === theme)
  const others = boards.filter(n => n.name.split('/')[2] !== theme)
  board.x = row.length ? Math.max(...row.map(n => n.x + n.width)) + GAP : 0
  board.y = row.length
    ? row[0].y
    : others.length
      ? Math.max(top, ...others.map(n => n.y + n.height + GAP))
      : top
}

async function drawHeader(page, sheet) {
  const name = `${PREFIX}${sheet.component}/header`
  for (const old of topLevel(page, name)) old.remove()
  const h = figma.createAutoLayout('VERTICAL', { name, itemSpacing: 8 })
  h.paddingLeft = h.paddingRight = h.paddingTop = h.paddingBottom = 24
  h.cornerRadius = 12
  h.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]
  h.strokes = [{ type: 'SOLID', color: { r: 0.88, g: 0.88, b: 0.9 } }]
  h.appendChild(uiText(sheet.title, { size: 28, bold: true }))
  const lines = [
    `Generated from ${sheet.source} at ${sheet.stamp} (${sheet.date}). A projection: the next redraw replaces it.`,
    `Rows: ${sheet.axisNames} (state left out). Columns: state. One board per look (theme / brand / mode).`,
    'Feedback: comment on a tile, or copy a tile or a board to the Handoff page and draw the change there. Layer names carry the cell id and look.',
  ]
  for (const line of lines) h.appendChild(uiText(line, { size: 13, color: MUTED, width: 1100 }))
  if (sheet.notProjected.length)
    h.appendChild(
      uiText(
        `Not drawn (unevaluable in the cells: shadows, gloss, lists): ${sheet.notProjected.join(', ')}`,
        { size: 12, color: MUTED, width: 1100 }
      )
    )
  if (sheet.notInCells.length)
    h.appendChild(
      uiText(
        `Not in the cells (the sheet draws these itself; a value here is a source gap): ${sheet.notInCells.join('; ')}`,
        { size: 12, color: MUTED, width: 1100 }
      )
    )
  h.x = 0
  h.y = 0
  return h
}

function drawBoard(sheet, board, packed, palette) {
  const boxes = packed.boxes
  const dark = onDark(palette)(board.bg)
  const ink = dark ? { r: 0.92, g: 0.92, b: 0.94 } : INK
  const muted = dark ? { r: 0.62, g: 0.62, b: 0.66 } : MUTED
  const name = `${PREFIX}${sheet.component}/${board.look}`
  const b = figma.createAutoLayout('VERTICAL', { name, itemSpacing: 0 })
  // The board shows its look through the variables' modes: switch them to see another look.
  vars.modes.clear()
  const [theme, brand, mode] = board.look.split('/')
  // Corners follow the theme, as in the cells: Retro and Terminal are square by default.
  const semantics = mode === 'dark' ? 'Dark' : 'Light'
  const wanted = { theme, brand, semantics, radius: 'theme' }
  for (const c of vars.collections.values()) {
    const m = wanted[c.name] && c.modes.find(x => x.name === wanted[c.name])
    if (!m) continue
    b.setExplicitVariableModeForCollection(c, m.modeId)
    vars.modes.set(c.id, m.modeId)
  }
  b.paddingLeft = b.paddingRight = b.paddingTop = b.paddingBottom = 24
  b.cornerRadius = 12
  b.fills = paint(palette, board.bg)
  b.strokes = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 }, opacity: 0.3 }]
  const title = uiText(board.look.replace(/\//g, ' · '), { size: 16, bold: true, color: ink })
  b.appendChild(title)
  const spacer = figma.createFrame()
  spacer.resize(1, 16)
  spacer.fills = []
  b.appendChild(spacer)
  const header = figma.createAutoLayout('HORIZONTAL', { name: 'columns' })
  header.fills = []
  const corner = figma.createFrame()
  corner.resize(LABEL_W, 24)
  corner.fills = []
  header.appendChild(corner)
  for (const col of sheet.cols) {
    const cell = figma.createAutoLayout('HORIZONTAL')
    cell.fills = []
    cell.resize(sheet.colW, 24)
    cell.primaryAxisSizingMode = 'FIXED'
    cell.primaryAxisAlignItems = 'CENTER'
    cell.appendChild(uiText(col, { size: 11, color: muted }))
    header.appendChild(cell)
  }
  b.appendChild(header)
  const grid = sheet.rows.map(() => new Array(sheet.cols.length))
  const ctx = { label: sheet.label, font: board.font, defaults: packed.defaults }
  for (const [row, col, i] of board.tiles) grid[row][col] = unpack(boxes[i], ctx)
  sheet.rows.forEach((row, r) => {
    const line = figma.createAutoLayout('HORIZONTAL', { name: row })
    line.fills = []
    line.counterAxisAlignItems = 'CENTER'
    line.minHeight = 64
    line.clipsContent = false
    const label = figma.createAutoLayout('HORIZONTAL')
    label.fills = []
    label.resize(LABEL_W, 20)
    label.primaryAxisSizingMode = 'FIXED'
    label.appendChild(uiText(row || '(one row)', { size: 11, color: muted }))
    line.appendChild(label)
    sheet.cols.forEach((col, c) => {
      const slot = figma.createAutoLayout('HORIZONTAL')
      slot.fills = []
      slot.resize(sheet.colW, 20)
      slot.primaryAxisSizingMode = 'FIXED'
      slot.counterAxisSizingMode = 'AUTO'
      slot.clipsContent = false
      slot.primaryAxisAlignItems = 'CENTER'
      slot.counterAxisAlignItems = 'CENTER'
      const box = grid[r][c]
      if (box) {
        const node = drawBox(box, palette)
        node.name = `${sheet.component} · ${row ? `${row}/` : ''}${col} · ${board.look}${box.lit ? ` — literal: ${box.lit}` : ''}`
        slot.appendChild(node)
      }
      line.appendChild(slot)
    })
    b.appendChild(line)
  })
  return b
}

/** Draws `boards` of `sheet` on its page; the first chunk also draws the header. */
export async function run(sheet, packed, palette, { header }) {
  const { boxes, boards } = packed
  let page = figma.root.children.find(p => p.name === sheet.page)
  if (!page) {
    page = figma.createPage()
    page.name = sheet.page
  }
  await figma.setCurrentPageAsync(page)
  const unpacked = []
  for (const board of boards)
    for (const box of boxes)
      unpacked.push(
        unpack(box, { label: sheet.label, font: board.font, defaults: packed.defaults })
      )
  const failedFonts = await loadFonts(unpacked)
  await loadVariables()
  stats.bound = stats.literal = 0
  stats.mismatched = []
  const created = []
  const kept = []
  let top = 0
  const head = topLevel(page, `${PREFIX}${sheet.component}/header`)[0]
  if (header) {
    for (const old of page.children.filter(n => n.name.startsWith(`${PREFIX}${sheet.component}/`)))
      kept.push(await retire(old))
    const h = await drawHeader(page, sheet)
    page.appendChild(h)
    created.push(h.id)
    top = h.height + GAP
  } else if (head) top = head.y + head.height + GAP
  for (const board of boards) {
    const name = `${PREFIX}${sheet.component}/${board.look}`
    for (const old of topLevel(page, name)) kept.push(await retire(old))
    const node = drawBoard(sheet, board, packed, palette)
    page.appendChild(node)
    const theme = board.look.split('/')[0]
    placeBoard(page, node, theme, top)
    mark(node)
    created.push(node.id)
  }
  return {
    page: page.id,
    created,
    failedFonts,
    // Boards a person had edited: moved to the Handoff page, not removed.
    kept: kept.filter(Boolean),
    boards: boards.map(b => b.look),
    // Bound values, literal paints, and bindings dropped because the variable disagreed.
    variables: {
      bound: stats.bound,
      literalPaints: stats.literal,
      mismatched: [...new Set(stats.mismatched)],
    },
  }
}

/** `run` for a script that carries its boards and palette deflated and in base64. */
export async function runPacked(sheet, data, options) {
  const [packed, palette] = JSON.parse(strFromU8(inflateSync(figma.base64Decode(data))))
  return run(sheet, packed, palette, options)
}

// ---------------------------------------------------------------- spec sheets

const SPEC_PREFIX = 'a63-spec/'
const SPEC_W = 1120
/** Column widths per column count: the key, a short fact, then the prose. */
const SPEC_COLS = { 2: [200, 856], 3: [200, 300, 540] }
const RULE = { r: 0.88, g: 0.88, b: 0.9 }

function specRow(cells, widths, { name, bold = false, color = INK } = {}) {
  const row = figma.createAutoLayout('HORIZONTAL', { name: name ?? 'row', itemSpacing: 16 })
  row.fills = []
  row.paddingTop = row.paddingBottom = 8
  row.strokes = [{ type: 'SOLID', color: RULE }]
  row.strokeTopWeight = 1
  row.strokeBottomWeight = row.strokeLeftWeight = row.strokeRightWeight = 0
  cells.forEach((text, i) => {
    const t = uiText(text || '—', {
      size: 12,
      bold: bold || i === 0,
      color: bold ? MUTED : color,
      width: widths[i],
    })
    row.appendChild(t)
  })
  return row
}

/** One component's spec board (src/spec-sheets.mjs), with every row named by its address. */
function drawSpec(sheet, meta) {
  const b = figma.createAutoLayout('VERTICAL', {
    name: `${SPEC_PREFIX}${sheet.component}/spec`,
    itemSpacing: 8,
  })
  b.paddingLeft = b.paddingRight = b.paddingTop = b.paddingBottom = 32
  b.cornerRadius = 12
  b.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]
  b.strokes = [{ type: 'SOLID', color: RULE }]
  b.appendChild(uiText(`${sheet.title} — spec`, { size: 28, bold: true }))
  const lines = [
    `Generated from ${sheet.source} at ${meta.stamp} (${meta.date}). A projection: the next redraw replaces it.`,
    sheet.cells
      ? 'How it looks per look: the golden-cells boards on this page.'
      : sheet.composes
        ? `No recipe of its own: it composes ${sheet.composes}, whose page shows how it looks.`
        : 'No recipe yet: this page shows the spec only. Its look comes from its parts’ components and tokens until it has golden cells.',
    'Feedback: comment on a row (its layer name is the spec entry), or draw the change on the Handoff page.',
  ]
  for (const line of lines) b.appendChild(uiText(line, { size: 13, color: MUTED, width: SPEC_W }))
  const intent = uiText(sheet.intent, { size: 16, width: SPEC_W })
  intent.name = `${sheet.component} · spec/intent`
  b.appendChild(intent)
  for (const section of sheet.sections) {
    const gap = figma.createFrame()
    gap.resize(1, 16)
    gap.fills = []
    b.appendChild(gap)
    b.appendChild(uiText(section.title, { size: 16, bold: true }))
    const widths = SPEC_COLS[section.cols.length]
    const table = figma.createAutoLayout('VERTICAL', { name: section.id, itemSpacing: 0 })
    table.fills = []
    table.appendChild(specRow(section.cols, widths, { name: 'columns', bold: true }))
    for (const row of section.rows)
      table.appendChild(
        specRow(row.cells, widths, { name: `${sheet.component} · spec/${section.id}/${row.key}` })
      )
    b.appendChild(table)
  }
  return b
}

/**
 * Draws spec sheets, each on its component's page (made when missing). A spec board replaces
 * the page's previous one and sits left of the golden-cells boards, which it never touches.
 */
export async function runSpecs(meta, data) {
  const sheets = JSON.parse(strFromU8(inflateSync(figma.base64Decode(data))))
  await figma.loadFontAsync(UI)
  await figma.loadFontAsync(UI_BOLD)
  const drawn = []
  const kept = []
  for (const sheet of sheets) {
    let page = figma.root.children.find(p => p.name === sheet.page)
    if (!page) {
      page = figma.createPage()
      page.name = sheet.page
    }
    if (page.loadAsync) await page.loadAsync()
    const name = `${SPEC_PREFIX}${sheet.component}/spec`
    for (const old of topLevel(page, name)) kept.push(await retire(old))
    const board = drawSpec(sheet, meta)
    page.appendChild(board)
    mark(board)
    const cells = page.children.filter(n => n.name.startsWith(`${PREFIX}${sheet.component}/`))
    board.x = cells.length ? Math.min(...cells.map(n => n.x)) - board.width - GAP : 0
    board.y = 0
    drawn.push({ component: sheet.component, page: page.id, board: board.id })
  }
  return { drawn, kept: kept.filter(Boolean) }
}

// ---------------------------------------------------------------- renders

const RENDER_PREFIX = 'a63-render/'

/**
 * Draws what the browser renders, from the visual baselines (scripts/build-renders.mjs): one
 * board per component, each story a crop of the component's atlas image. `hashes` maps an atlas
 * file to its image hash in this file. The board sits left of everything else on the page.
 */
export async function runRenders(meta, sheets, hashes) {
  await figma.loadFontAsync(UI)
  await figma.loadFontAsync(UI_BOLD)
  const drawn = []
  for (const sheet of sheets) {
    let page = figma.root.children.find(p => p.name === sheet.page)
    if (!page) {
      page = figma.createPage()
      page.name = sheet.page
    }
    if (page.loadAsync) await page.loadAsync()
    const name = `${RENDER_PREFIX}${sheet.component}`
    for (const old of topLevel(page, name)) old.remove()
    const b = figma.createAutoLayout('VERTICAL', { name, itemSpacing: 24 })
    b.paddingLeft = b.paddingRight = b.paddingTop = b.paddingBottom = 32
    b.cornerRadius = 12
    b.fills = [{ type: 'SOLID', color: { r: 0.96, g: 0.96, b: 0.97 } }]
    b.strokes = [{ type: 'SOLID', color: RULE }]
    b.appendChild(uiText(`${sheet.title} — rendered`, { size: 28, bold: true }))
    b.appendChild(
      uiText(
        `The Storybook visual baselines at ${meta.stamp} (${meta.date}): pictures of the real component, to look at. The editable boards are to the right.`,
        { size: 13, color: MUTED, width: SPEC_W }
      )
    )
    for (const line of sheet.lines) {
      const row = figma.createAutoLayout('HORIZONTAL', { name: 'row', itemSpacing: 32 })
      row.fills = []
      row.counterAxisAlignItems = 'MIN'
      for (const t of line) {
        const cell = figma.createAutoLayout('VERTICAL', { name: t.story, itemSpacing: 8 })
        cell.fills = []
        cell.appendChild(uiText(t.label, { size: 12, color: MUTED }))
        const r = figma.createRectangle()
        r.name = `${sheet.component} · render/${t.story}`
        r.resize(t.w, t.h)
        r.cornerRadius = 8
        const [W, H] = sheet.atlases[t.atlas].size
        r.fills = [
          {
            type: 'IMAGE',
            scaleMode: 'CROP',
            imageHash: hashes[sheet.atlases[t.atlas].file],
            imageTransform: [
              [t.w / W, 0, t.x / W],
              [0, t.h / H, t.y / H],
            ],
          },
        ]
        cell.appendChild(r)
        row.appendChild(cell)
      }
      b.appendChild(row)
    }
    page.appendChild(b)
    const others = page.children.filter(n => n !== b)
    b.x = others.length ? Math.min(...others.map(n => n.x)) - b.width - GAP : 0
    b.y = 0
    drawn.push({ component: sheet.component, page: page.id, board: b.id })
  }
  return { drawn }
}

// ---------------------------------------------------------------- index

/** Draws the review index and the Handoff guide, and puts the pages in the index's order. */
export async function runIndex(meta, { index, guide, groups }) {
  await figma.loadFontAsync(UI)
  await figma.loadFontAsync(UI_BOLD)
  const doc = (name, blocks) => {
    const f = figma.createAutoLayout('VERTICAL', { name, itemSpacing: 12 })
    f.paddingLeft = f.paddingRight = f.paddingTop = f.paddingBottom = 40
    f.cornerRadius = 12
    f.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]
    f.strokes = [{ type: 'SOLID', color: RULE }]
    for (const [kind, text] of blocks)
      f.appendChild(
        kind === 'h1'
          ? uiText(text, { size: 32, bold: true, width: 960 })
          : kind === 'h2'
            ? uiText(text, { size: 18, bold: true, width: 960 })
            : uiText(text, { size: 14, color: kind === 'note' ? MUTED : INK, width: 960 })
      )
    return f
  }
  const review = figma.root.children[0]
  if (review.loadAsync) await review.loadAsync()
  const indexName = `${PREFIX}review/index`
  for (const old of topLevel(review, indexName)) old.remove()
  const board = doc(indexName, index)
  review.appendChild(board)
  const links = new Map(figma.root.children.map(p => [p.name, p]))
  for (const group of groups) {
    const list = uiText(group.pages.join('\n'), { size: 14, width: 960 })
    let at = 0
    for (const name of group.pages) {
      const page = links.get(name)
      if (page && list.setRangeHyperlink)
        list.setRangeHyperlink(at, at + name.length, { type: 'NODE', value: page.id })
      at += name.length + 1
    }
    board.appendChild(uiText(`${group.title} (${group.pages.length})`, { size: 18, bold: true }))
    board.appendChild(list)
  }
  const handoff = await handoffPage()
  const guideName = 'a63-handoff/guide'
  for (const old of topLevel(handoff, guideName)) old.remove()
  const g = doc(guideName, guide)
  handoff.appendChild(g)
  g.x = -g.width - GAP
  g.y = 0
  // Review, Handoff, then each group behind a divider; pages the index does not know stay last.
  const order = [review, handoff]
  const dividers = figma.root.children.filter(p => /^-+$/.test(p.name))
  for (const group of groups) {
    let divider = dividers.shift()
    if (!divider) {
      divider = figma.createPage()
      divider.name = '---'
    }
    order.push(divider, ...group.pages.map(n => links.get(n)).filter(Boolean))
  }
  order.forEach((page, i) => {
    if (figma.root.children[i] !== page) figma.root.insertChild(i, page)
  })
  return { index: board.id, handoff: handoff.id, guide: g.id, pages: figma.root.children.length }
}
