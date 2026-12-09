import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { AtomError } from './core.mjs'
import { formatEnvelope } from './format.mjs'
import { gap, gapLabel, gapRepository } from './gap.mjs'

describe('atom63 gap', () => {
  it('drafts a source-gap issue with a prefilled link and a gh command', () => {
    const { type, data } = gap(['a token for the gap', "between a label's hint"], {
      kind: 'token',
      tried: 'gap: 6px',
      where: 'settings form',
    })
    assert.equal(type, 'gap.report')
    assert.equal(data.title, "Source gap (token): a token for the gap between a label's hint")
    assert.deepEqual(data.labels, [gapLabel])
    assert.match(data.body, /## Where it is needed\n\nsettings form/)
    assert.match(data.body, /gap: 6px/)
    const url = new URL(data.url)
    assert.equal(url.pathname, `/${gapRepository}/issues/new`)
    assert.equal(url.searchParams.get('labels'), 'source-gap')
    assert.equal(url.searchParams.get('title'), data.title)
    assert.equal(url.searchParams.get('body'), data.body)
    assert.match(
      data.command,
      /^gh issue create --repo atom63\/atom63-design-system --label source-gap /
    )
    assert.match(data.command, /label'\\''s hint/, 'quotes a single quote for the shell')
    assert.match(formatEnvelope({ type, data }), /instead of writing a local value/)
  })

  it('needs words and a known kind', () => {
    assert.throws(
      () => gap([]),
      err => err instanceof AtomError && err.code === 'gap.empty_need'
    )
    assert.throws(
      () => gap('x', { kind: 'colour' }),
      err => err instanceof AtomError && err.code === 'gap.unknown_kind'
    )
  })
})
