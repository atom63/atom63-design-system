/**
 * The conformance matrix (ADR 0010, Phase 3): for every component with a spec, every renderer in
 * `renderers.json`, and every outcome in the component's spec, whether that renderer proves it;
 * and for every component with golden cells, whether that renderer reaches them.
 *
 * A required renderer must prove everything: `check:completeness` fails on any gap. Any other
 * renderer is reported, gaps included, so the matrix says how far each renderer has come.
 * A check in another repository is recorded with the hash of the cells file it passed against;
 * once the cells change, its record is stale until it passes again. Each renderer also names the
 * check that runs the transition cases (generated/transitions.json, Phase 5), recorded the same way
 * with the hash of that file; every component whose spec writes transitions is held to it.
 */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import Ajv2020 from 'ajv/dist/2020.js'

import { cellComponents, cellsOutput } from './recipe-values.mjs'

const designDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const root = path.resolve(designDir, '../..')
const readJson = file => JSON.parse(readFileSync(path.join(root, file), 'utf8'))

export const renderersFile = 'packages/design/renderers.json'
export const conformanceOutput = 'packages/design/generated/conformance.json'
export const transitionsFile = 'packages/design/generated/transitions.json'

/** Every component with a spec (as components.mjs lists them; repeated here to keep imports one-way). */
const specComponents = () =>
  readdirSync(path.join(designDir, 'components'), { withFileTypes: true })
    .filter(
      e =>
        e.isDirectory() && existsSync(path.join(designDir, 'components', e.name, 'component.json'))
    )
    .map(e => e.name)
    .sort()

const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Whether a test file in this repository defines a test (or a describe block) with this title. */
function defines(file, name) {
  const testPath = path.join(root, file)
  if (!existsSync(testPath)) return false
  const text = readFileSync(testPath, 'utf8')
  return ['"', "'", '`'].some(q =>
    new RegExp(`\\b(?:it|test|describe)\\(\\s*${escape(`${q}${name}${q}`)}`).test(text)
  )
}

const sha256 = file =>
  existsSync(path.join(root, file))
    ? createHash('sha256')
        .update(readFileSync(path.join(root, file)))
        .digest('hex')
    : null

/** Schema problems with the renderers source. */
export function renderersProblems(renderers = readJson(renderersFile)) {
  const ajv = new Ajv2020({ allErrors: true })
  const validate = ajv.compile(readJson('packages/design/schema/renderers.schema.json'))
  if (validate(renderers)) return []
  return validate.errors.map(e => `${renderersFile}${e.instancePath || ''}: ${e.message}`)
}

/**
 * The matrix. Cell statuses: `checked` (a test in this repository), `passed` (a recorded run in
 * another repository, against today's cells), `stale` (recorded against other cells), `missing`
 * (no check named), `broken` (a test this repository should hold and does not). Outcome
 * statuses: `tested` or `untested`.
 */
export function conformanceMatrix({
  renderers = readJson(renderersFile).renderers,
  specs = Object.fromEntries(
    specComponents().map(name => [
      name,
      readJson(`packages/design/components/${name}/component.json`),
    ])
  ),
} = {}) {
  const transitionsHash = sha256(transitionsFile)
  /** A renderer's transitions check: checked, passed, stale, missing or broken, as for cells. */
  const transitionsOf = renderer => {
    const check = renderer.transitions
    if (!check) return { status: 'missing' }
    let status
    if (renderer.repository)
      status = !check.passed
        ? 'missing'
        : check.passed.transitionsSha256 === transitionsHash
          ? 'passed'
          : 'stale'
    else status = defines(check.file, check.name) ? 'checked' : 'broken'
    return {
      status,
      check: `${renderer.repository ? `${renderer.repository}: ` : ''}${check.file} › ${check.name}`,
      ...(check.passed ? { commit: check.passed.commit, cases: check.passed.cases } : {}),
    }
  }
  const components = {}
  for (const [name, spec] of Object.entries(specs)) {
    const hasTransitions = Object.values(spec.behavior ?? {}).some(b => b.transitions?.length)
    // A component that composes another (SearchField, an InputGroup) is held to that one's cells,
    // or to its own where it adds a recipe of its own (Toolbar's gaps).
    const drawnBy = spec.composes && !cellComponents.includes(name) ? spec.composes : name
    const hasCells = cellComponents.includes(drawnBy)
    const cellsHash = hasCells ? sha256(cellsOutput(drawnBy)) : null
    const byRenderer = {}
    for (const [id, renderer] of Object.entries(renderers)) {
      const entry = { role: renderer.role, required: renderer.required }
      if (hasCells) {
        const check = renderer.cells?.[drawnBy]
        let status = 'missing'
        if (check && renderer.repository)
          status = !check.passed
            ? 'missing'
            : check.passed.cellsSha256 === cellsHash
              ? 'passed'
              : 'stale'
        else if (check) status = defines(check.file, check.name) ? 'checked' : 'broken'
        entry.cells = { status, ...(spec.composes ? { composes: spec.composes } : {}) }
        if (check) {
          entry.cells.check = `${renderer.repository ? `${renderer.repository}: ` : ''}${check.file} › ${check.name}`
          if (check.passed) {
            entry.cells.commit = check.passed.commit
            entry.cells.values = check.passed.values
          }
        }
      }
      if (hasTransitions) entry.transitions = transitionsOf(renderer)
      entry.outcomes = Object.fromEntries(
        Object.entries(spec.outcomes).map(([outcome, value]) => [
          outcome,
          value.tests.some(test => test.renderer === id) ? 'tested' : 'untested',
        ])
      )
      byRenderer[id] = entry
    }
    components[name] = byRenderer
  }
  return { components }
}

/** What fails: a broken check anywhere, and any gap on a required renderer. */
export function conformanceProblems(matrix = conformanceMatrix()) {
  const problems = []
  for (const [name, byRenderer] of Object.entries(matrix.components)) {
    for (const [id, entry] of Object.entries(byRenderer)) {
      const at = text => problems.push(`${name} on ${id}: ${text}`)
      if (entry.cells?.status === 'broken')
        at(`the golden-cell check ${entry.cells.check} is not in this repository`)
      if (entry.transitions?.status === 'broken')
        at(`the transitions check ${entry.transitions.check} is not in this repository`)
      if (!entry.required) continue
      if (entry.cells && !['checked', 'passed'].includes(entry.cells.status))
        at(`the golden cells are ${entry.cells.status}; ${renderersFile} must name a check`)
      if (entry.transitions && !['checked', 'passed'].includes(entry.transitions.status))
        at(`the transitions are ${entry.transitions.status}; ${renderersFile} must name a check`)
      for (const [outcome, status] of Object.entries(entry.outcomes))
        if (status !== 'tested') at(`outcome "${outcome}" has no test for this renderer`)
    }
  }
  return problems
}

/** The generated file: the matrix, with a header saying where it comes from. */
export function renderConformance(matrix = conformanceMatrix()) {
  return `${JSON.stringify(
    {
      $comment: `GENERATED by \`pnpm generate:design\` from ${renderersFile} and each component.json's outcomes. The conformance matrix of ADR 0010: component × renderer × outcome, and each renderer's golden-cell and transitions checks. Never edit by hand.`,
      ...matrix,
    },
    null,
    2
  )}\n`
}
