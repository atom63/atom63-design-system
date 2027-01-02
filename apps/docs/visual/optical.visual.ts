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

/** An app window with a bar, a sidebar and a body, drawn as the design system draws it. */
const appWindow = (body: string, { bar = '', sidebar = '' } = {}) => `<style>
  .a63-Window { --a63-surface-document: #fff; --a63-surface-sidebar: #f4f4f4; --a63-border-subtle: #ddd; width: 360px }
  .a63-Window-title-bar { height: 40px; background: var(--a63-surface-sidebar) }
  .a63-Window-sidebar { width: 100px; background: var(--a63-surface-sidebar); border-right: 1px solid var(--a63-border-subtle) }
  .a63-Window-body { flex: 1; height: 300px; background: var(--a63-surface-document) }
  .panes { display: flex; border-top: 1px solid var(--a63-border-subtle) }
</style><div class="a63-Window" data-slot="window"><div class="a63-Window-title-bar" style="${bar}"></div><div class="panes"><div class="a63-Window-sidebar" style="${sidebar}"></div><div class="a63-Window-body">${body}</div></div></div>`
const pane = (style: string) =>
  `<div style="height: 270px"></div><div style="height: 30px; ${style}"></div>`

type Case = { bad: string; good: string; name: string; options?: OpticalOptions }

const CASES: Record<keyof typeof opticalRules, Case[]> = {
  edge: [
    {
      name: 'a title in an open dialog',
      bad: `<div role="dialog" style="position: fixed; inset: 40px; padding: 16px; border: 1px solid #999"><h2 style="padding-left: 4px">Rename</h2>${lines}</div>`,
      good: `<div role="dialog" style="position: fixed; inset: 40px; padding: 16px; border: 1px solid #999"><h2>Rename</h2>${lines}</div>`,
    },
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
      name: 'a word off the middle of its button',
      bad: `<main><button style="width: 160px; height: 36px; background: #ddd; padding-top: 8px">Save</button></main>`,
      good: `<main><button style="width: 160px; height: 36px; background: #ddd">Save</button></main>`,
    },
    {
      name: 'an icon off the middle of its button',
      bad: `<main><button class="plate" aria-label="Edit" style="padding-left: 6px">${ICON}</button></main>`,
      good: `<main>${plate}</main>`,
    },
  ],
  crowded: [
    {
      name: 'buttons with words 2px apart',
      bad: `<main><div class="row" style="gap: 2px"><button style="padding: 8px 12px; background: #ddd">Save</button><button style="padding: 8px 12px; background: #ddd">Cancel</button></div></main>`,
      good: `<main><div class="row" style="gap: 8px"><button style="padding: 8px 12px; background: #ddd">Save</button><button style="padding: 8px 12px; background: #ddd">Cancel</button></div></main>`,
    },
    {
      name: 'a button beside one in a list, in sight and scrolled away',
      bad: `<main><div style="position: relative; height: 200px"><div style="position: absolute; left: 0; top: 0; width: 60px; height: 100px; overflow-y: auto"><div style="height: 20px"></div><button style="width: 60px; padding: 8px 0; background: #ddd">Save</button></div><button style="position: absolute; left: 62px; top: 20px; padding: 8px 12px; background: #ddd">Search</button></div></main>`,
      good: `<main><div style="position: relative; height: 200px"><div style="position: absolute; left: 0; top: 0; width: 60px; height: 100px; overflow-y: auto"><div style="height: 140px"></div><button style="width: 60px; padding: 8px 0; background: #ddd">Save</button></div><button style="position: absolute; left: 62px; top: 140px; padding: 8px 12px; background: #ddd">Search</button></div></main>`,
    },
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
      name: 'one taller row in a list',
      bad: `<main><ul style="list-style: none; padding: 0"><li style="height: 44px">One</li><li style="height: 44px">Two</li><li style="height: 48px">Three</li></ul></main>`,
      good: `<main><ul style="list-style: none; padding: 0"><li style="height: 44px">One</li><li style="height: 44px">Two</li><li style="height: 44px">Three</li></ul></main>`,
    },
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
    {
      name: 'a label above the middle of the icon after it',
      bad: `<main><div class="row" style="gap: 8px"><span style="padding-bottom: 8px">Saved</span>${ICON}</div></main>`,
      good: `<main><div class="row" style="gap: 8px"><span>Saved</span>${ICON}</div></main>`,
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
      name: 'a line its box cuts from below',
      bad: `<main><div style="height: 12px; overflow: hidden">A title</div></main>`,
      good: `<main><div style="height: 20px; overflow: hidden">A title</div></main>`,
    },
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
  leading: [
    {
      name: 'the title of a dialog on a line height of 1',
      bad: `<main><h2 style="width: 200px; font-size: 20px; line-height: 1">Are you sure you want to erase the items?</h2></main>`,
      good: `<main><h2 style="width: 200px; font-size: 20px; line-height: 24px">Are you sure you want to erase the items?</h2></main>`,
    },
  ],
  placed: [
    {
      name: 'a dialog in the middle of the screen, off its window',
      bad: `<div data-slot="window" style="position: absolute; left: 10px; top: 20px; width: 300px; height: 400px; border: 1px solid #999"></div><div role="alertdialog" style="position: fixed; left: 95px; top: 90px; width: 200px; border: 1px solid #999">Empty the bin?</div>`,
      good: `<div data-slot="window" style="position: absolute; left: 10px; top: 20px; width: 300px; height: 400px; border: 1px solid #999"></div><div role="alertdialog" style="position: fixed; left: 60px; top: 90px; width: 200px; border: 1px solid #999">Empty the bin?</div>`,
    },
  ],
  window: [
    {
      name: 'a status bar on a ground of its own',
      bad: appWindow(pane('background: #e8e8e8; border-top: 1px solid var(--a63-border-subtle)')),
      good: appWindow(
        pane(
          'background: var(--a63-surface-sidebar); border-top: 1px solid var(--a63-border-subtle)'
        )
      ),
    },
    {
      name: 'a line in another colour',
      bad: appWindow(pane('border-top: 1px solid #999')),
      good: appWindow(pane('border-top: 1px solid var(--a63-border-subtle)')),
    },
    {
      name: 'a pane on the other ground with no line',
      bad: appWindow(pane('background: var(--a63-surface-sidebar)')),
      good: appWindow(pane('background: var(--a63-surface-document)')),
    },
    {
      name: 'a second line beside the sidebar',
      bad: appWindow(
        '<div style="height: 300px; border-left: 1px solid var(--a63-border-subtle)"></div>'
      ),
      good: appWindow('<div style="height: 300px"></div>'),
    },
    {
      name: 'a sidebar an app gives its own fill',
      bad: appWindow('', { sidebar: 'background: #eef' }),
      good: appWindow('', { bar: 'background: #008' }),
    },
  ],
  foreign: [
    {
      name: 'a native select in a screen of the design system',
      bad: `<main data-slot="app-view"><p><select><option>Theme</option></select></p></main>`,
      good: `<main data-slot="app-view"><p data-slot="native-select"><select><option>Theme</option></select></p></main>`,
    },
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
    'the name under a tile, almost as wide as the tile': `<main>${lines}<div style="width: 80px; display: flex; flex-direction: column; align-items: center"><button style="width: 100%; height: 40px; background: #ddd" aria-label="Dark mode"></button><span><i style="display: inline-block; width: 6px"></i>Dark mode</span></div></main>`,
    'a chosen row as wide as its window': appWindow(
      '<ul style="list-style: none; padding: 0"><li style="height: 30px; background: #06c; border-bottom: 1px solid #999"></li></ul>'
    ),
    'the track of a scrollbar as tall as its pane': appWindow(
      '<div style="position: relative; height: 300px"><div data-slot="scroll-area-scrollbar" style="position: absolute; inset: 0 0 0 auto; width: 16px; background: #ccc"></div></div>'
    ),
    'a centred empty state': `<main>${lines}<div style="text-align: center">No notes</div></main>`,
    'the plate of a chosen row, with its words on the edge': `<main>${lines}<button style="margin: 0 -8px; padding: 8px; background: #ddd; text-align: left">Desktop</button></main>`,
    'a list inside a list': `<main><ul style="list-style: none; padding: 0"><li>One</li><li>Two</li><li>Three<ul style="list-style: none; padding: 0 0 0 10px"><li>Four</li></ul></li></ul></main>`,
    'a panel that has slid away': `<main>${lines}</main><div style="position: absolute; top: 0; left: 0; width: 0; overflow: hidden"><p style="width: 200px">Closed</p></div>`,
    'files in a folder, which are chosen like options': `<main><div role="listbox"><div role="option">Notes</div></div></main>`,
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

test('fails when it has nothing to measure', async () => {
  const cli = path.resolve(import.meta.dirname, '../../../packages/cli/src/bin.mjs')
  const { stdout } = await promisify(execFile)(
    process.execPath,
    [cli, 'optical', 'data:text/html,<p>One</p>', '--scope', '.nope', '--json'],
    { cwd: path.resolve(import.meta.dirname, '..') }
  ).catch((error: { stdout: string }) => error)
  expect((JSON.parse(stdout) as { data: { code: string } }).data.code).toBe('optical.no_match')
})
