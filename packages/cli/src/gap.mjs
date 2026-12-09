/**
 * `atom63 gap`: the sanctioned path when the design system lacks what a
 * screen needs (ADR 0010, agent protocol). Instead of writing a local value,
 * an agent records the gap as an issue labelled `source-gap` in the design
 * system's repository, where the value gets decided once, in the source.
 *
 * The command only drafts the issue: it returns the title, the body, a
 * prefilled new-issue link and a `gh` command. It reads and writes nothing,
 * so the MCP server serves it too.
 */
import { AtomError } from './core.mjs'

export const gapKinds = ['token', 'component', 'variant', 'pattern', 'rule', 'other']
export const gapRepository = 'atom63/atom63-design-system'
export const gapLabel = 'source-gap'

const quote = value => `'${value.replace(/'/g, `'\\''`)}'`

/**
 * @param {string[] | string | undefined} need What is missing, in words.
 * @param {{ kind?: string, tried?: string, where?: string }} [options]
 */
export function gap(need, { kind = 'other', tried, where } = {}) {
  const text = (Array.isArray(need) ? need.join(' ') : (need ?? '')).trim()
  if (!text) {
    throw new AtomError(
      'gap.empty_need',
      'Say what the design system is missing, e.g. atom63 gap "a token for the gap between a label and its hint" --kind token.'
    )
  }
  if (!gapKinds.includes(kind)) {
    throw new AtomError('gap.unknown_kind', `Unknown kind "${kind}".`, gapKinds)
  }
  const title = `Source gap (${kind}): ${text}`
  const body = [
    '## What is missing',
    '',
    text,
    '',
    '## Where it is needed',
    '',
    where?.trim() || '_Not given._',
    '',
    '## What a local value would have been',
    '',
    tried?.trim() || '_Not given._',
    '',
    'Opened with `atom63 gap` instead of writing a local value (ADR 0010). Decide the value in the design source (`packages/design`, or the current source of its layer), release it, and replace any stopgap with it.',
  ].join('\n')
  const query = new URLSearchParams({ title, body, labels: gapLabel })
  return {
    type: 'gap.report',
    data: {
      kind,
      title,
      body,
      labels: [gapLabel],
      repository: gapRepository,
      url: `https://github.com/${gapRepository}/issues/new?${query}`,
      command: `gh issue create --repo ${gapRepository} --label ${gapLabel} --title ${quote(title)} --body ${quote(body)}`,
    },
  }
}
