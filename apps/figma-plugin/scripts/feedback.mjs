/**
 * Turns Figma comments on the review sheets into source-gap drafts against `packages/design`.
 * The sheets are a projection (ADR 0010), so a comment is never applied in Figma: it becomes an
 * issue or a pull request on the JSON the sheet was generated from.
 *
 * Two inputs, both written by an agent through the Figma MCP:
 *   1. comments.json: the `get_comments` result for the review file.
 *   2. names.json: `{ "<nodeId>": "<layer name>" }` for each comment's node, from the snippet
 *      `node scripts/feedback.mjs --snippet <nodeId…>` prints (run it with `use_figma`). The
 *      snippet walks up from the pinned node to the nearest tile or board.
 *
 *   node scripts/feedback.mjs comments.json names.json [--file <fileKey>]   # Markdown drafts
 *
 * A tile is named `<component> · <cell id> · <look>` and a board `a63-sheet/<component>/<look>`.
 * Each draft names the cell, quotes the comment and lists the cell's current values for that look,
 * so the fix starts from the source and not from the picture.
 */
import { readFileSync } from 'node:fs'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { cellIn } from '../../../packages/design/lib/recipe.mjs'
import { loadTable } from '../src/sheets.mjs'
import { loadComponentSpec } from '../src/spec-sheets.mjs'

const TILE = /^([a-z-]+) · (.+?) · ([a-z]+\/[a-z]+\/(?:light|dark))(?: — .*)?$/
const BOARD = /^a63-sheet\/([a-z-]+)\/([a-z]+\/[a-z]+\/(?:light|dark))$/
const SPEC = /^([a-z-]+) · spec\/(intent|[a-z]+\/.+)$/

/** Reads a tile, board or spec row name; undefined for anything else. */
export function parseTarget(name) {
  const spec = SPEC.exec(name ?? '')
  if (spec) return { component: spec[1], spec: spec[2] }
  const tile = TILE.exec(name ?? '')
  if (tile) return { component: tile[1], cell: tile[2], look: tile[3] }
  const board = BOARD.exec(name ?? '')
  if (board) return { component: board[1], look: board[2] }
  return undefined
}

/** The use_figma script that names each node by its nearest tile or board. */
export function snippet(ids) {
  return `const tile = ${TILE}, board = ${BOARD}, spec = ${SPEC}, out = {}
for (const id of ${JSON.stringify(ids)}) {
  let node = await figma.getNodeByIdAsync(id)
  while (node && node.type !== 'PAGE' && !tile.test(node.name) && !board.test(node.name) && !spec.test(node.name)) node = node.parent
  out[id] = node && node.type !== 'PAGE' ? node.name : null
}
return out`
}

const nodeOf = comment => comment.position?.nodeId ?? comment.client_meta?.node_id

/** One draft per root comment that lands on a sheet; replies are folded into their thread. */
export function drafts({ comments }, names, { fileKey } = {}) {
  const tables = new Map()
  const table = name => {
    if (!tables.has(name)) tables.set(name, loadTable(name))
    return tables.get(name)
  }
  const replies = new Map()
  for (const c of comments) {
    const parent = c.parentId ?? c.parent_id
    if (parent) replies.set(parent, [...(replies.get(parent) ?? []), c])
  }
  const out = []
  for (const c of comments) {
    if (c.parentId ?? c.parent_id) continue
    if (c.resolvedAt ?? c.resolved_at) continue
    const node = nodeOf(c)
    const target = parseTarget(names[node])
    const text = (c.message ?? '').trim()
    const thread = [text, ...(replies.get(c.id) ?? []).map(r => (r.message ?? '').trim())]
    const link =
      fileKey && node
        ? `https://www.figma.com/design/${fileKey}?node-id=${node.replace(':', '-')}`
        : undefined
    if (!target) {
      out.push({ kind: 'unmapped', id: c.id, text, node })
      continue
    }
    if (target.spec) {
      const pointer = target.spec.split('/')
      const [section, ...rest] = pointer
      const key = rest.join('/')
      const spec = loadComponentSpec(target.component)
      const entry =
        section === 'intent'
          ? spec.intent
          : (spec[section]?.values?.[key] ?? spec[section]?.[key] ?? spec[section])
      out.push({
        kind: 'draft',
        id: c.id,
        title: `${target.component}: ${text.split('\n')[0].slice(0, 72)} (spec ${target.spec})`,
        body: [
          `Review feedback on the spec entry \`${target.spec}\`, from the Figma spec sheet${link ? ` ([node](${link}))` : ''}.`,
          '',
          ...thread.map(line => `> ${line.replace(/\n/g, '\n> ')}`),
          '',
          `Source: \`packages/design/components/${target.component}/component.json\`, \`/${pointer.join('/')}\`.`,
          '',
          'The entry now:',
          '',
          '```json',
          JSON.stringify(entry, null, 2),
          '```',
        ].join('\n'),
      })
      continue
    }
    let values
    if (target.cell) {
      try {
        values = cellIn(table(target.component), target.cell, target.look)
      } catch (error) {
        values = { error: String(error.message ?? error) }
      }
    }
    const where = target.cell ? `\`${target.cell}\` in ${target.look}` : `the ${target.look} board`
    const first = text.split('\n')[0].slice(0, 72)
    out.push({
      kind: 'draft',
      id: c.id,
      title: `${target.component}: ${first} (${target.cell ?? target.look})`,
      body: [
        `Review feedback on ${where}, from the Figma review sheet${link ? ` ([node](${link}))` : ''}.`,
        '',
        ...thread.map(line => `> ${line.replace(/\n/g, '\n> ')}`),
        '',
        `Source: \`packages/design/components/${target.component}/recipe.json\` (cells: \`packages/design/generated/${target.component}.cells.json\`).`,
        ...(values
          ? [
              '',
              'Current values for this cell and look:',
              '',
              '```json',
              JSON.stringify(values, null, 2),
              '```',
            ]
          : []),
      ].join('\n'),
    })
  }
  return out
}

export function toMarkdown(list) {
  return list
    .map(d =>
      d.kind === 'draft'
        ? `## ${d.title}\n\n${d.body}\n`
        : `## Not on a sheet: comment ${d.id}\n\nNode ${d.node ?? '(none)'} is not inside a tile or board.\n\n> ${d.text}\n`
    )
    .join('\n')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args[0] === '--snippet') {
    process.stdout.write(`${snippet(args.slice(1))}\n`)
  } else {
    const fileAt = args.indexOf('--file')
    const fileKey = fileAt >= 0 ? args[fileAt + 1] : undefined
    const [commentsPath, namesPath] = args.filter((_, i) => i !== fileAt && i !== fileAt + 1)
    if (!commentsPath || !namesPath) {
      process.stderr.write(
        'usage: feedback.mjs comments.json names.json [--file <fileKey>] | --snippet <nodeId…>\n'
      )
      process.exit(2)
    }
    const comments = JSON.parse(readFileSync(commentsPath, 'utf8'))
    const names = JSON.parse(readFileSync(namesPath, 'utf8'))
    process.stdout.write(toMarkdown(drafts(comments, names, { fileKey })))
  }
}
