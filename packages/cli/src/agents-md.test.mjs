import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

import { agentsBlock, markers, ruleEnforcementErrors, syncAgentsBlock } from './agents-md.mjs'
import { rules } from './rules.mjs'

describe('AGENTS.md section', () => {
  it('states every rule, with its reason unless a check fully enforces it', () => {
    const block = agentsBlock()
    for (const rule of rules) {
      assert.ok(block.includes(rule.rule), rule.id)
      for (const check of [rule.check ?? []].flat())
        assert.ok(block.includes(`\`${check}\``), rule.id)
      if (rule.check && !rule.partial)
        assert.ok(!block.includes(rule.why), `${rule.id} leaves its reason to the check`)
      else assert.ok(block.includes(rule.why), rule.id)
    }
    assert.ok(block.startsWith(markers.start) && block.endsWith(markers.end))
  })

  it('says for every rule how it is enforced, or why it is not', () => {
    assert.deepEqual(ruleEnforcementErrors(), [])
    assert.match(agentsBlock(), /`atom63 rules` gives each rule with its reason/)
  })

  it('flags a rule with neither a check nor a reason', () => {
    const base = { rule: 'Do it.', why: 'Because.' }
    assert.deepEqual(
      ruleEnforcementErrors([
        { id: 'craft', ...base, check: 'raw-color' },
        { id: 'other', ...base, checkedBy: 'axe fails it.' },
        { id: 'reason', ...base, unchecked: 'It is a judgement.' },
        { id: 'bare', ...base },
        { id: 'blank', ...base, unchecked: ' ' },
        { id: 'both', ...base, check: 'raw-color', unchecked: 'It is a judgement.' },
      ]).map(error => error.split(':')[0]),
      ['bare', 'blank', 'both']
    )
  })

  it('points projects without the CLI at the published docs', () => {
    const block = agentsBlock({ variant: 'docs' })
    assert.match(block, /https:\/\/system\.atom63\.io\/llms\.txt/)
    assert.doesNotMatch(block, /atom63 search/)
    assert.doesNotMatch(block, /check:craft|atom63 rules/)
    for (const rule of rules) {
      assert.ok(block.includes(rule.rule), rule.id)
      assert.ok(block.includes(rule.why), `${rule.id} keeps its reason without the CLI`)
    }
    assert.match(block, /Checked by the craft rules in `@atom63\/eslint-plugin`/)
  })

  it('replaces only the marked block', () => {
    const before = `# Guide\n\nKeep me.\n\n${markers.start}\nold\n${markers.end}\n\nAnd me.\n`
    const after = syncAgentsBlock(before)
    assert.ok(after.startsWith('# Guide\n\nKeep me.\n\n'))
    assert.ok(after.endsWith('\n\nAnd me.\n'))
    assert.ok(after.includes('## Building UI with Atom63'))
    assert.equal(syncAgentsBlock(after), after)
  })

  it('refuses a file without the markers', () => {
    assert.throws(() => syncAgentsBlock('# No block here\n'), /no atom63:agents block/)
  })

  it("keeps this repo's AGENTS.md in step with the table", () => {
    const file = readFileSync(new URL('../../../AGENTS.md', import.meta.url), 'utf8')
    assert.equal(syncAgentsBlock(file), file)
  })
})
