/**
 * The replication benchmark: can the design system rebuild existing product
 * screens from its public components alone? For each screen in
 * benchmarks/replication it measures the source (escapes, gaps, lines of
 * code, components used), then opens the built screen in every theme and mode
 * and runs the reference checks, axe and an overflow check, and saves a
 * screenshot of each render with a contact sheet per screen.
 *
 * Needs `pnpm --filter atom63-replication-benchmark build` first, and
 * Playwright's Chromium.
 *
 * Usage:
 *   pnpm replication [--screen <id>] [--out <dir>] [--write] [--check]
 *
 * --out    where screenshots go (default: a temporary directory, printed)
 * --write  write docs/design-system/audits/replication-<date>.md and its JSON
 * --check  exit 1 when a screen misses the thresholds in thresholds.json
 * --judge  score each screen's screenshots with a visual judge (`claude -p`, Read tool only),
 *          which sees the reference in words and the images, never the source
 * --judge-model <id>  the judge's model (default: the CLI's default)
 * --judge-runs <n>    judge each screen n times and report the mean and spread (default 1)
 */
import { execFile } from 'node:child_process'
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs, promisify } from 'node:util'

import axe from 'axe-core'
import { chromium } from 'playwright'

import { readThemes } from '../../packages/design/scripts/themes.mjs'
import { spawnServer, stopCommand } from './lib/command.mjs'
import { roleTokens, tokenTiers } from '../../packages/eslint-plugin/src/core/craft.mjs'
import {
  escapeRules,
  fidelity,
  judgePrompt,
  measureScreen,
  meetsThresholds,
  parseJudge,
  parseReference,
  toMatcher,
} from './lib/replication.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const benchDir = path.join(root, 'benchmarks/replication')
const auditsDir = path.join(root, 'docs/design-system/audits')
const themes = readThemes().themes.map(theme => theme.id)
const modes = ['light', 'dark']

const { values: args } = parseArgs({
  options: {
    check: { type: 'boolean' },
    out: { type: 'string' },
    screen: { type: 'string' },
    judge: { type: 'boolean' },
    'judge-model': { type: 'string' },
    'judge-runs': { type: 'string' },
    write: { type: 'boolean' },
  },
})

const thresholds = JSON.parse(readFileSync(path.join(benchDir, 'thresholds.json'), 'utf8'))
const manifest = JSON.parse(
  readFileSync(path.join(root, 'packages/styles/generated/atom63.tokens.json'), 'utf8')
)
const scanOptions = {
  knownTokens: new Set(manifest.entries.map(entry => entry.cssVar)),
  roles: roleTokens(
    JSON.parse(readFileSync(path.join(root, 'packages/styles/src/tailwind/roles.json'), 'utf8'))
  ),
  // Screens are consumer code: they may read only public tokens.
  tiers: tokenTiers(manifest.entries, manifest.publicTier),
}

/* ---------- source ---------- */

const ids = readdirSync(path.join(benchDir, 'references'))
  .filter(name => name.endsWith('.json'))
  .map(name => name.replace(/\.json$/, ''))
  .filter(id => !args.screen || id === args.screen)
if (!ids.length) throw new Error(`No reference matches ${args.screen}`)

const screensDir = path.join(benchDir, 'src/screens')
const screenFiles = readdirSync(screensDir)
const registry = readFileSync(path.join(screensDir, 'index.ts'), 'utf8')

const screens = ids.map(id => {
  const reference = parseReference(
    readFileSync(path.join(benchDir, 'references', `${id}.json`), 'utf8'),
    id
  )
  // A screen is its own file plus any file in a folder of the same name.
  const files = new Map()
  for (const name of screenFiles) {
    if (name === `${id}.tsx` || name === `${id}.css`) {
      files.set(`src/screens/${name}`, readFileSync(path.join(screensDir, name), 'utf8'))
    }
  }
  if (!files.size) throw new Error(`benchmarks/replication/src/screens/${id}.tsx is missing`)
  if (!registry.includes(`'${id}'`))
    throw new Error(`${id} is not registered in src/screens/index.ts`)
  return { id, reference, source: measureScreen(files, scanOptions) }
})

/* ---------- renders ---------- */

async function preview() {
  const { createServer } = await import('node:net')
  const port = await new Promise((resolve, reject) => {
    const server = createServer()
    server.listen(0, '127.0.0.1', () => {
      const { port: free } = server.address()
      server.close(() => resolve(free))
    })
    server.on('error', reject)
  })
  const child = spawnServer(
    'pnpm',
    ['exec', 'vite', 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'],
    { cwd: benchDir, stdio: 'ignore' }
  )
  const url = `http://127.0.0.1:${port}`
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      if ((await fetch(url)).ok) return { url, stop: () => stopCommand(child) }
    } catch {
      // not up yet
    }
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  stopCommand(child)
  throw new Error('vite preview did not start; build the benchmark first')
}

/** Runs one reference check against the open page. */
async function runCheck(page, check, viewport) {
  let scope = page
  if (check.within) scope = page.getByRole(check.within)
  let locator
  if (check.role) {
    const options = {}
    if (check.name) options.name = toMatcher(check.name)
    if (check.level) options.level = check.level
    if (check.checked !== undefined) options.checked = check.checked
    locator = scope.getByRole(check.role, options)
  } else if (check.selector) {
    locator = scope.locator(check.selector)
  } else {
    locator = scope.getByText(toMatcher(check.text))
  }
  const all = await locator.all()
  const boxes = []
  for (const element of all) {
    if (!(await element.isVisible())) continue
    // An element with `display: contents` has no box of its own: use its children's.
    const box = await element.evaluate(node => {
      const rects = [node, ...node.children]
        .map(child => child.getBoundingClientRect())
        .filter(rect => rect.width > 0 && rect.height > 0)
      if (!rects.length) return null
      const x = Math.min(...rects.map(rect => rect.left))
      const y = Math.min(...rects.map(rect => rect.top))
      return {
        align: getComputedStyle(node).textAlign,
        height: Math.max(...rects.map(rect => rect.bottom)) - y,
        width: Math.max(...rects.map(rect => rect.right)) - x,
        x,
        y,
      }
    })
    if (!box) continue
    boxes.push(box)
  }
  const { width, height } = viewport
  const fits = box => {
    if (check.position === 'top' && box.y > height * 0.25) return false
    if (check.position === 'bottom' && (box.y + box.height < height * 0.75 || box.y > height))
      return false
    if (check.position === 'upper' && box.y + box.height / 2 > height / 2) return false
    if (check.side === 'start' && box.x + box.width / 2 > width / 2) return false
    if (check.side === 'end' && box.x + box.width / 2 < width / 2) return false
    if (check.minXRatio && box.x / width < check.minXRatio) return false
    if (check.minWidthRatio && box.width / width < check.minWidthRatio) return false
    if (check.textAlign && box.align !== check.textAlign) return false
    return true
  }
  const passing = boxes.filter(fits)
  const min = check.min ?? 1
  let pass = passing.length >= min && (check.max === undefined || boxes.length <= check.max)
  if (pass && check.sameRow) {
    const tops = passing.map(box => Math.round(box.y))
    pass = Math.max(...tops) - Math.min(...tops) <= 4
  }
  return { found: boxes.length, id: check.id, pass }
}

const outDir = args.out ? path.resolve(args.out) : mkdtempSync(path.join(tmpdir(), 'replication-'))
mkdirSync(outDir, { recursive: true })

const server = await preview()
// CHROMIUM_PATH points at a preinstalled Chromium when Playwright's own build is absent.
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
)
try {
  for (const screen of screens) {
    const { viewport } = screen.reference
    screen.renders = []
    for (const theme of themes) {
      for (const mode of modes) {
        const context = await browser.newContext({
          colorScheme: mode,
          deviceScaleFactor: 2,
          reducedMotion: 'reduce',
          viewport,
        })
        const page = await context.newPage()
        const errors = []
        page.on('pageerror', error => errors.push(String(error).slice(0, 300)))
        page.on('console', message => {
          if (message.type() === 'error') errors.push(message.text().slice(0, 300))
        })
        await page.goto(`${server.url}/?screen=${screen.id}&theme=${theme}&mode=${mode}`, {
          waitUntil: 'networkidle',
        })
        await page.waitForTimeout(400)

        const checks = []
        for (const check of screen.reference.checks)
          checks.push(await runCheck(page, check, viewport))
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )
        await page.addScriptTag({ content: axe.source })
        const axeResult = await page.evaluate(() =>
          window.axe.run(document, { resultTypes: ['violations'] })
        )
        const shot = `${screen.id}-${theme}-${mode}.png`
        await page.screenshot({
          fullPage: screen.reference.form === 'desktop',
          path: path.join(outDir, shot),
        })
        screen.renders.push({
          axe: axeResult.violations.map(violation => ({
            id: violation.id,
            nodes: violation.nodes.length,
          })),
          checks,
          errors,
          fidelity: fidelity(checks),
          mode,
          overflow,
          shot,
          theme,
        })
        await context.close()
      }
    }

    // A contact sheet: every theme and mode side by side.
    const sheet = await browser.newPage({
      deviceScaleFactor: 1,
      viewport: { width: 1600, height: 900 },
    })
    const cells = screen.renders
      .map(
        render =>
          `<figure><img src="data:image/png;base64,${readFileSync(path.join(outDir, render.shot)).toString('base64')}"><figcaption>${render.theme} · ${render.mode}</figcaption></figure>`
      )
      .join('')
    const columns = screen.reference.form === 'phone' ? 8 : 4
    await sheet.setContent(
      `<style>body{margin:0;padding:16px;font:13px system-ui;background:#f4f4f5;color:#18181b}h1{font-size:16px;margin:0 0 12px}main{display:grid;grid-template-columns:repeat(${columns},1fr);gap:12px;align-items:start}figure{margin:0}img{width:100%;display:block;border:1px solid #d4d4d8;border-radius:6px}figcaption{padding-top:4px;color:#52525b}</style><h1>${screen.reference.title}</h1><main>${cells}</main>`
    )
    await sheet.screenshot({ fullPage: true, path: path.join(outDir, `${screen.id}-sheet.png`) })
    await sheet.close()
  }
} finally {
  await browser.close()
  server.stop()
}

/* ---------- visual judge ---------- */

/** One judge run: a fresh `claude -p` in a folder that holds only the screenshots. */
async function judge(screen) {
  const folder = mkdtempSync(path.join(tmpdir(), `judge-${screen.id}-`))
  const images = ['sheet.png', 'light.png', 'dark.png']
  copyFileSync(path.join(outDir, `${screen.id}-sheet.png`), path.join(folder, images[0]))
  copyFileSync(path.join(outDir, `${screen.id}-modern-light.png`), path.join(folder, images[1]))
  copyFileSync(path.join(outDir, `${screen.id}-modern-dark.png`), path.join(folder, images[2]))
  const cliArgs = [
    '-p',
    judgePrompt(screen.reference, images),
    '--allowedTools',
    'Read',
    '--output-format',
    'json',
  ]
  if (args['judge-model']) cliArgs.push('--model', args['judge-model'])
  let lastError
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { stdout } = await promisify(execFile)('claude', cliArgs, {
        cwd: folder,
        maxBuffer: 16 * 1024 * 1024,
        timeout: 10 * 60 * 1000,
      })
      const envelope = JSON.parse(stdout)
      return { ...parseJudge(envelope.result ?? ''), cost: envelope.total_cost_usd ?? null }
    } catch (error) {
      lastError = error
    }
  }
  throw new Error(judgeFailure(lastError))
}

/** The reason a judge run failed, in one line: the CLI's own message when its JSON says why. */
function judgeFailure(error) {
  try {
    const envelope = JSON.parse(error?.stdout ?? '')
    if (envelope.is_error && envelope.result) return String(envelope.result).split('\n')[0]
  } catch {
    // Not JSON: fall back to the process error below.
  }
  return String(error?.message ?? error).split('\n')[0]
}

if (args.judge) {
  const runs = Math.max(1, Number(args['judge-runs'] ?? 1))
  await Promise.all(
    screens.map(async screen => {
      screen.judge = []
      try {
        for (let run = 0; run < runs; run++) screen.judge.push(await judge(screen))
      } catch (error) {
        // Keep the structural scores and screenshots: report the judge as failed instead of losing the run.
        screen.judgeError = error.message
        console.error(`The visual judge failed for ${screen.id}: ${error.message}`)
      }
    })
  )
}

/* ---------- scores ---------- */

for (const screen of screens) {
  const failedChecks = new Map()
  for (const render of screen.renders) {
    for (const check of render.checks) {
      if (check.pass) continue
      const label = screen.reference.checks.find(entry => entry.id === check.id)?.label ?? check.id
      failedChecks.set(check.id, {
        id: check.id,
        label,
        renders: [...(failedChecks.get(check.id)?.renders ?? []), `${render.theme}/${render.mode}`],
      })
    }
  }
  screen.score = {
    axe: screen.renders.reduce((sum, render) => sum + render.axe.length, 0),
    errors: screen.renders.reduce((sum, render) => sum + render.errors.length, 0),
    escapeCount: screen.source.escapeCount,
    failedChecks: [...failedChecks.values()],
    fidelity: Math.min(...screen.renders.map(render => render.fidelity)),
    overflow: screen.renders.filter(render => render.overflow > 0).length,
  }
  if (screen.judge?.length) {
    const totals = screen.judge.map(run => run.total)
    screen.score.visual = Math.round(totals.reduce((sum, value) => sum + value, 0) / totals.length)
    screen.score.visualSpread = Math.max(...totals) - Math.min(...totals)
  }
  screen.verdict = meetsThresholds(screen.score, thresholds)
  if (screen.judgeError) {
    // The visual score was asked for and is missing: the screen cannot be said to meet the bar.
    screen.verdict = { pass: false, reasons: [...screen.verdict.reasons, 'visual judge failed'] }
  }
}

const date = new Date().toISOString().slice(0, 10)
const percent = value => `${Math.round(value * 100)}%`
const lines = []
lines.push(`# Replication benchmark, ${date}`, '')
lines.push(
  'Each screen rebuilds a common product pattern from the public `@atom63/ui-react` components and public tokens only (`benchmarks/replication`). Escapes count every place the screen had to step outside the system; fidelity is the share of the reference checks that pass, taking the worst of the four themes in light and dark; gaps are what the builder found missing. Generated by `node scripts/design-system/replication.mjs --write`.',
  ''
)
lines.push(
  `Thresholds (\`benchmarks/replication/thresholds.json\`): at most ${thresholds.maxEscapes} escapes, ${thresholds.maxAxe} axe violations, no overflow${typeof thresholds.minFidelity === 'number' ? `, fidelity at least ${percent(thresholds.minFidelity)}` : '; structural fidelity is reported but does not gate'}${typeof thresholds.minVisual === 'number' ? `, and a visual judge score of at least ${thresholds.minVisual}/100 when the judge runs (provisional until calibrated)` : ''}. The launch bar is every screen meeting them.`,
  ''
)
lines.push(
  '| Screen | Escapes | Visual | Fidelity | Gaps | axe | LOC | Components | System share | Meets thresholds |'
)
lines.push('| --- | --: | --: | --: | --: | --: | --: | --: | --: | --- |')
const visualCell = (score, judgeError) =>
  judgeError
    ? 'judge failed'
    : score.visual === undefined
      ? '–'
      : `${score.visual}${score.visualSpread ? ` ±${score.visualSpread / 2}` : ''}`
for (const screen of screens) {
  lines.push(
    `| ${screen.reference.title} | ${screen.score.escapeCount} | ${visualCell(screen.score, screen.judgeError)} | ${percent(screen.score.fidelity)} | ${screen.source.gaps.length} | ${screen.score.axe} | ${screen.source.loc} | ${screen.source.components} | ${screen.source.share === null ? '–' : percent(screen.source.share)} | ${screen.verdict.pass ? 'yes' : `no: ${screen.verdict.reasons.join(', ')}`} |`
  )
}
const total = key => screens.reduce((sum, screen) => sum + screen.score[key], 0)
lines.push(
  `| **All** | **${total('escapeCount')}** | | **${percent(Math.min(...screens.map(screen => screen.score.fidelity)))}** | **${screens.reduce((sum, screen) => sum + screen.source.gaps.length, 0)}** | **${total('axe')}** | **${screens.reduce((sum, screen) => sum + screen.source.loc, 0)}** | | | **${screens.filter(screen => screen.verdict.pass).length}/${screens.length}** |`,
  ''
)
lines.push('## Escapes by rule', '')
lines.push(`| Screen | ${escapeRules.join(' | ')} |`)
lines.push(`| --- | ${escapeRules.map(() => '--:').join(' | ')} |`)
for (const screen of screens) {
  lines.push(
    `| ${screen.id} | ${escapeRules.map(rule => screen.source.byRule[rule]).join(' | ')} |`
  )
}
lines.push('')
for (const screen of screens) {
  lines.push(`## ${screen.reference.title}`, '', screen.reference.pattern, '')
  if (screen.score.failedChecks.length) {
    lines.push('**Failed checks:**', '')
    for (const check of screen.score.failedChecks)
      lines.push(
        `- ${check.label} (\`${check.id}\`): ${check.renders.length === 8 ? 'every render' : check.renders.join(', ')}`
      )
    lines.push('')
  } else
    lines.push(`All ${screen.reference.checks.length} checks pass in every theme and mode.`, '')
  if (screen.source.escapes.length) {
    lines.push('**Escapes:**', '')
    for (const escape of screen.source.escapes)
      lines.push(
        `- \`${escape.rule}${escape.detail ? `/${escape.detail}` : ''}\` ${escape.file}:${escape.line} \`${escape.match}\``
      )
    lines.push('')
  }
  if (screen.source.gaps.length) {
    lines.push('**Gaps:**', '')
    for (const gap of screen.source.gaps) lines.push(`- ${gap.text} (${gap.file}:${gap.line})`)
    lines.push('')
  }
  if (screen.judge?.length) {
    const scores = Object.keys(screen.judge[0].scores)
      .map(key => `${key} ${screen.judge.map(run => run.scores[key]).join('/')}`)
      .join(', ')
    lines.push(
      `**Visual judge** (${screen.judge.length} run${screen.judge.length > 1 ? 's' : ''}): ${scores}.`,
      ''
    )
    for (const issue of screen.judge[0].issues) lines.push(`- ${issue}`)
    lines.push('')
  }
  if (screen.judgeError) lines.push(`**Visual judge failed:** ${screen.judgeError}`, '')
  const axeIds = [...new Set(screen.renders.flatMap(render => render.axe.map(entry => entry.id)))]
  if (axeIds.length) lines.push(`**axe:** ${axeIds.join(', ')}`, '')
  const errors = [...new Set(screen.renders.flatMap(render => render.errors))]
  if (errors.length) lines.push(`**Console errors:** ${errors.slice(0, 3).join('; ')}`, '')
}
const report = `${lines.join('\n')}\n`

if (args.write) {
  mkdirSync(path.join(auditsDir, 'replication'), { recursive: true })
  writeFileSync(path.join(auditsDir, `replication-${date}.md`), report)
  writeFileSync(
    path.join(auditsDir, 'replication', `replication-${date}.json`),
    `${JSON.stringify({ date, screens: screens.map(({ id, renders, score, source, verdict }) => ({ id, renders, score, source, verdict })), thresholds }, null, 2)}\n`
  )
}
process.stdout.write(report)
process.stdout.write(`\nScreenshots and contact sheets: ${outDir}\n`)
if (args.check && screens.some(screen => !screen.verdict.pass)) process.exitCode = 1
