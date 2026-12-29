import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'
import { measureOptical, opticalRules, type OpticalOptions } from '@atom63/cli/optical'
import { expect, type Page, test } from '@playwright/test'

/*
 * What `atom63 optical` finds and what it leaves alone, on small pages: each case is drawn once
 * with the miss and once without it. It runs here because this job has a browser.
 */

const STYLE = `<style>
  * { box-sizing: border-box; margin: 0 }
  body { font: 14px/20px Arial, sans-serif; background: #fff }
  button { font: inherit; border: 0; padding: 0; background: none }
  svg { display: block; width: 18px; height: 18px; flex: none }
  main { padding: 16px; display: grid; gap: 16px }
  .row { display: flex; align-items: center }
  .plate { width: 44px; height: 44px; border: 1px solid #999; border-radius: 22px; display: grid; place-items: center }
</style>`
const ICON = '<svg viewBox="0 0 18 18"><path d="M0 0h18v18H0z"/></svg>'
const plate = `<button class="plate" aria-label="Edit">${ICON}</button>`
const lines = '<p>One</p><p>Two</p><p>Three</p>'

async function measure(page: Page, body: string, options: OpticalOptions = {}) {
  await page.setContent(STYLE + body)
  const findings = await page.evaluate(measureOptical, options)
  return findings.map(({ rule }) => rule)
}

type Case = { bad: string; good: string; name: string; options?: OpticalOptions }

const CASES: Record<keyof typeof opticalRules, Case[]> = {
  edge: [
    {
      name: 'a field that starts 8px before the text',
      bad: `<main>${lines}<div style="margin: 0 -8px; height: 36px; background: #eee; padding: 8px">Search</div></main>`,
      good: `<main>${lines}<div style="height: 36px; background: #eee; padding: 8px">Search</div></main>`,
    },
    {
      name: 'a title off a known margin',
      options: { margin: 16 },
      bad: `<main><h1 style="padding-left: 4px">Notes</h1></main>`,
      good: `<main><h1>Notes</h1></main>`,
    },
    {
      name: 'the thumb of a slider that leaves its track',
      bad: `<main>${lines}<div style="height: 8px; background: #999; position: relative"><i style="position: absolute; left: -10px; top: -6px; width: 20px; height: 20px; background: #06c"></i></div></main>`,
      good: `<main>${lines}<div style="height: 8px; background: #999; position: relative"><i style="position: absolute; left: 0; top: -6px; width: 20px; height: 20px; background: #06c"></i></div></main>`,
    },
    {
      name: 'a lone icon set in by the hit area of its link',
      bad: `<main><a href="#" style="width: 38px; height: 38px; display: grid; place-items: center">${ICON}</a>${lines}</main>`,
      good: `<main><a href="#" style="width: 38px; height: 38px; margin-left: -10px; display: grid; place-items: center">${ICON}</a>${lines}</main>`,
    },
    {
      name: 'a page that keeps room for a scrollbar at one side',
      options: { margin: 16 },
      bad: `<main style="padding-right: 26px"><div style="height: 40px; background: #eee"></div></main>`,
      good: `<main><div style="height: 40px; background: #eee"></div></main>`,
    },
  ],
  centered: [
    {
      name: 'an icon off the middle of its button',
      bad: `<main><button class="plate" aria-label="Edit" style="padding-left: 6px">${ICON}</button></main>`,
      good: `<main>${plate}</main>`,
    },
  ],
  crowded: [
    {
      name: 'round buttons 8px apart with 13px inside',
      bad: `<main><div class="row" style="gap: 8px">${plate}${plate}</div></main>`,
      good: `<main><div class="row" style="gap: 12px">${plate}${plate}</div></main>`,
    },
    {
      name: 'round buttons 4px above the line under them',
      bad: `<div style="padding: 16px 16px 4px; border-bottom: 1px solid #999">${plate}</div>`,
      good: `<div style="padding: 16px 16px 12px; border-bottom: 1px solid #999">${plate}</div>`,
    },
  ],
  row: [
    {
      name: 'controls of two heights in one row',
      bad: `<main><div class="row" style="gap: 8px"><button style="height: 36px; padding: 0 12px; background: #ddd">Save</button><button style="height: 32px; padding: 0 12px; background: #ddd">Cancel</button></div></main>`,
      good: `<main><div class="row" style="gap: 8px"><button style="height: 36px; padding: 0 12px; background: #ddd">Save</button><button style="height: 36px; padding: 0 12px; background: #ddd">Cancel</button></div></main>`,
    },
    {
      name: 'one taller row in a menu',
      bad: `<div role="menu" data-slot="menu"><div role="menuitem" style="height: 32px">Cut</div><div role="menuitem" style="height: 32px">Copy</div><div role="menuitem" style="height: 38px">Paste</div></div>`,
      good: `<div role="menu" data-slot="menu"><div role="menuitem" style="height: 32px">Cut</div><div role="menuitem" style="height: 32px">Copy</div><div role="menuitem" style="height: 32px">Paste</div></div>`,
    },
  ],
  label: [
    {
      name: 'a label below the middle of its icon',
      bad: `<main><div class="row" style="gap: 8px">${ICON}<span style="padding-top: 8px">Desktop</span></div></main>`,
      good: `<main><div class="row" style="gap: 8px">${ICON}<span>Desktop</span></div></main>`,
    },
  ],
  grid: [
    {
      name: 'tiles in columns that do not reach the end of the page',
      bad: `<div style="display: grid; grid-template-columns: repeat(2, 170px); text-align: center; padding: 16px">${'<div>File</div>'.repeat(4)}</div>`,
      good: `<div style="display: grid; grid-template-columns: repeat(2, 1fr); text-align: center; padding: 16px">${'<div>File</div>'.repeat(4)}</div>`,
    },
  ],
  cut: [
    {
      name: 'a word its box cuts in two',
      bad: `<main><div style="width: 60px; overflow: hidden; white-space: nowrap">A long title here</div></main>`,
      good: `<main><div style="width: 60px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis">A long title here</div></main>`,
    },
  ],
  corner: [
    {
      name: 'a card rounder than the panel around it',
      bad: `<main><div style="border: 1px solid #999; border-radius: 8px; padding: 6px"><div style="height: 60px; background: #ddd; border-radius: 14px"></div></div></main>`,
      good: `<main><div style="border: 1px solid #999; border-radius: 14px; padding: 6px"><div style="height: 60px; background: #ddd; border-radius: 8px"></div></div></main>`,
    },
  ],
  foreign: [
    {
      name: 'a menu that is not from the design system',
      bad: `<div role="menu"><div role="menuitem">Cut</div></div>`,
      good: `<div role="menu" data-slot="dropdown-menu-content"><div role="menuitem">Cut</div></div>`,
    },
  ],
}

test.use({ viewport: { height: 844, width: 390 } })

for (const [rule, cases] of Object.entries(CASES))
  for (const { bad, good, name, options } of cases)
    test(`${rule}: ${name}`, async ({ page }) => {
      expect(await measure(page, bad, options)).toContain(rule)
      expect(await measure(page, good, options)).toEqual([])
    })

test('leaves alone what is a choice', async ({ page }) => {
  const choices = {
    'a centred empty state': `<main>${lines}<div style="text-align: center">No notes</div></main>`,
    'the plate of a chosen row, with its words on the edge': `<main>${lines}<button style="margin: 0 -8px; padding: 8px; background: #ddd; text-align: left">Desktop</button></main>`,
    'a list inside a list': `<main><ul style="list-style: none; padding: 0"><li>One</li><li>Two</li><li>Three<ul style="list-style: none; padding: 0 0 0 10px"><li>Four</li></ul></li></ul></main>`,
    'a panel that has slid away': `<main>${lines}</main><div style="position: absolute; top: 0; left: 0; width: 0; overflow: hidden"><p style="width: 200px">Closed</p></div>`,
    'a row that scrolls sideways': `<main><div style="overflow-x: auto; white-space: nowrap">${'Chips and more chips '.repeat(6)}</div></main>`,
  }
  for (const [name, body] of Object.entries(choices))
    expect.soft(await measure(page, body), name).toEqual([])
})

test('opens a page from the command line', async () => {
  const cli = path.resolve(import.meta.dirname, '../../../packages/cli/src/bin.mjs')
  const page = `data:text/html,${encodeURIComponent(`${STYLE}<main><div class="row" style="gap: 8px">${plate}${plate}</div></main>`)}`
  // It exits 1 on a finding, so the promise rejects with the output.
  const { code, stdout } = await promisify(execFile)(
    process.execPath,
    [cli, 'optical', page, '--json'],
    {
      cwd: path.resolve(import.meta.dirname, '..'),
    }
  ).then(
    () => ({ code: 0, stdout: '' }),
    (error: { code: number; stdout: string }) => error
  )
  expect(code).toBe(1)
  const { data } = JSON.parse(stdout) as { data: { findings: { rule: string; view: string }[] } }
  expect(data.findings.map(({ rule, view }) => `${view} ${rule}`)).toEqual([
    'phone crowded',
    'desktop crowded',
  ])
})
