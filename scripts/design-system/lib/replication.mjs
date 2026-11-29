/**
 * The source measures of the replication benchmark (benchmarks/replication):
 * how far a screen rebuilt from the design system had to step outside it.
 * Pure functions over file contents, so they are unit-tested without a browser.
 *
 * An escape is any place a screen did something the system should have done
 * for it. The rules, each counted once per occurrence:
 *
 * - `craft`: a `check:craft` violation (raw color, unknown or internal token,
 *   physical property, focus ring, mode branch, token role), at the consumer
 *   token tier.
 * - `literal-color`: a hex, `rgb()`, `hsl()` or `oklch()` color anywhere.
 * - `inline-style`: a `style` prop.
 * - `arbitrary-value`: a Tailwind arbitrary value (`w-[37px]`) that reads no
 *   token, safe-area inset or spacing step.
 * - `arbitrary-selector`: a Tailwind arbitrary variant (`[&>svg]:size-6`),
 *   which reaches into markup the screen does not own.
 * - `raw-control`: an interactive HTML element (`button`, `a`, `input`, …)
 *   that is not the `render` element of a design-system component.
 * - `component-override`: a color, type, border, radius or shadow utility in
 *   the `className` of a design-system component, which repaints it.
 * - `off-system-import`: an import from anything other than the published
 *   design-system entry points, React and the icon set.
 * - `custom-css`: a CSS rule in a screen's own stylesheet.
 *
 * Gaps are what the builder wrote down while building: a `gap:` comment names
 * a component, prop or token the system lacks. They are listed, not scored.
 */
import ts from 'typescript'

import { scanCss, scanSource } from './craft-rules.mjs'
import { countJsxElements, findLiterals, interactiveHtml, systemShare } from './vibe-measure.mjs'

/** Rule ids, in report order. */
export const escapeRules = [
  'craft',
  'literal-color',
  'inline-style',
  'arbitrary-value',
  'arbitrary-selector',
  'raw-control',
  'component-override',
  'off-system-import',
  'custom-css',
]

const allowedImport =
  /^(?:react|react-dom(?:\/client)?|lucide-react|@atom63\/ui-react(?:\/(?:calendar|chart|layout|media|media\/lightbox|preview|theme))?|@atom63\/styles(?:\/.*)?)$/

/* A token read, a safe-area inset, a spacing step or a theme function: still the system's values. */
const tokenValue = /var\(--|env\(|--spacing\(|theme\(/

/* Utilities that repaint a component rather than place it. */
const paintUtility =
  /^(?:text-(?!(?:start|end|center|left|right|justify|wrap|nowrap|balance|pretty|ellipsis|clip)$)|bg-|border|rounded|shadow|font-|leading-|tracking-|ring|outline|opacity-|fill-|stroke-)/

const comment = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length
}

/** `gap:` notes in comments: `{ line, text }`. */
export function findGaps(text) {
  const gaps = []
  for (const match of text.matchAll(comment)) {
    const body = match[0].replace(/^\/[*/]\s*|\s*\*\/$/g, '').replace(/\s+/g, ' ')
    const gap = /^gap:\s*(.+)$/i.exec(body.trim())
    if (gap) gaps.push({ line: lineOf(text, match.index), text: gap[1].trim() })
  }
  return gaps
}

/** Lines of code: not blank and not only a comment. */
export function countLoc(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, ''))
    .split('\n')
    .filter(line => line.trim() && !line.trim().startsWith('//')).length
}

/** Class tokens in a className string, with their variants. */
function classTokens(value) {
  return value.split(/\s+/).filter(Boolean)
}

/**
 * Escapes in one TSX file that need its syntax tree: raw controls, inline
 * styles, component overrides, arbitrary values and selectors, imports.
 */
export function findSyntaxEscapes(source, fileName = 'file.tsx') {
  const file = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const escapes = []
  const at = node => file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1
  const systemNames = new Set()

  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement)) continue
    const from = /** @type {import('typescript').StringLiteral} */ (statement.moduleSpecifier).text
    if (from.startsWith('.')) continue
    if (!allowedImport.test(from)) {
      escapes.push({ rule: 'off-system-import', line: at(statement), match: from })
    }
    const bindings = statement.importClause?.namedBindings
    if (from.startsWith('@atom63/') && bindings && ts.isNamedImports(bindings)) {
      for (const element of bindings.elements) systemNames.add(element.name.text)
    }
  }

  const isRenderProp = node => {
    // <Item render={<a … />}>: the element is the component's own root.
    let parent = node.parent
    if (ts.isJsxElement(parent)) parent = parent.parent
    if (parent && ts.isParenthesizedExpression(parent)) parent = parent.parent
    return (
      parent &&
      ts.isJsxExpression(parent) &&
      ts.isJsxAttribute(parent.parent) &&
      parent.parent.name.getText(file) === 'render'
    )
  }

  const classValues = attribute => {
    const init = attribute.initializer
    if (!init) return []
    if (ts.isStringLiteral(init)) return [init.text]
    const values = []
    const collect = node => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
        values.push(node.text)
      else if (ts.isTemplateExpression(node)) {
        values.push(node.head.text)
        for (const span of node.templateSpans) values.push(span.literal.text)
      }
      ts.forEachChild(node, collect)
    }
    collect(init)
    return values
  }

  const visit = node => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(file)
      const element = ts.isJsxOpeningElement(node) ? node.parent : node
      if (interactiveHtml.has(tag) && tag !== 'form' && !isRenderProp(element)) {
        escapes.push({ rule: 'raw-control', line: at(node), match: `<${tag}>` })
      }
      for (const attribute of node.attributes.properties) {
        if (!ts.isJsxAttribute(attribute)) continue
        const name = attribute.name.getText(file)
        if (name === 'style')
          escapes.push({ rule: 'inline-style', line: at(attribute), match: 'style' })
        if (name !== 'className') continue
        for (const value of classValues(attribute)) {
          for (const token of classTokens(value)) {
            const utility = token.slice(token.lastIndexOf(':') + 1).replace(/^!|!$/g, '')
            const variants = token.slice(0, token.lastIndexOf(':') + 1)
            if (/\[[^\]]*\]:?/.test(variants)) {
              escapes.push({ rule: 'arbitrary-selector', line: at(attribute), match: token })
            }
            const arbitrary = /\[([^\]]+)\]/.exec(utility)
            if (arbitrary && !tokenValue.test(arbitrary[1])) {
              escapes.push({ rule: 'arbitrary-value', line: at(attribute), match: token })
            }
            if (systemNames.has(tag.split('.')[0]) && paintUtility.test(utility)) {
              escapes.push({
                rule: 'component-override',
                line: at(attribute),
                match: `${tag} ${token}`,
              })
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return escapes
}

/** CSS rules in a stylesheet (each `{` that opens declarations). */
export function countCssRules(css) {
  return (css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}@;]+\{[^{}]*\}/g) ?? []).length
}

/**
 * Every source measure for one screen.
 * @param {Map<string, string>} files relative path → content
 * @param {{ knownTokens?: Set<string>, roles?: Record<string, string>, tiers?: unknown }} [options]
 */
export function measureScreen(files, options = {}) {
  const escapes = []
  const gaps = []
  const jsx = { system: 0, thirdParty: 0, interactiveHtml: 0, systemNames: {} }
  let loc = 0
  for (const [relative, text] of files) {
    loc += countLoc(text)
    for (const gap of findGaps(text)) gaps.push({ file: relative, ...gap })
    if (relative.endsWith('.css')) {
      for (const violation of scanCss(text, options))
        escapes.push({ file: relative, ...violation, rule: 'craft', detail: violation.rule })
      const rules = countCssRules(text)
      for (let index = 0; index < rules; index++)
        escapes.push({ file: relative, rule: 'custom-css', line: 0, match: 'rule' })
      continue
    }
    for (const violation of scanSource(text, options)) {
      escapes.push({
        file: relative,
        line: violation.line,
        match: violation.match,
        rule: 'craft',
        detail: violation.rule,
      })
    }
    for (const literal of findLiterals(relative, text).literalColors) {
      escapes.push({ file: relative, line: 0, match: literal, rule: 'literal-color' })
    }
    if (relative.endsWith('.tsx')) {
      for (const escape of findSyntaxEscapes(text, relative))
        escapes.push({ file: relative, ...escape })
      const counts = countJsxElements(text, relative)
      jsx.system += counts.system
      jsx.thirdParty += counts.thirdParty
      jsx.interactiveHtml += counts.interactiveHtml
      for (const [name, count] of Object.entries(counts.systemNames)) {
        jsx.systemNames[name] = (jsx.systemNames[name] ?? 0) + count
      }
    }
  }
  const byRule = Object.fromEntries(escapeRules.map(rule => [rule, 0]))
  for (const escape of escapes) byRule[escape.rule]++
  return {
    escapes,
    byRule,
    escapeCount: escapes.length,
    gaps,
    loc,
    components: Object.keys(jsx.systemNames).length,
    share: systemShare({ ...jsx }),
  }
}

/**
 * The fidelity of one render: the share of reference checks that pass.
 * @param {{ id: string, pass: boolean }[]} results
 */
export function fidelity(results) {
  return results.length === 0 ? 0 : results.filter(result => result.pass).length / results.length
}

/**
 * Whether a screen meets the release thresholds.
 * @param {{ escapeCount: number, fidelity: number, axe: number, overflow: number, gaps?: unknown[] }} screen
 * @param {{ maxEscapes: number, minFidelity?: number | null, maxAxe: number }} thresholds
 */
export function meetsThresholds(screen, thresholds) {
  const reasons = []
  if (screen.escapeCount > thresholds.maxEscapes)
    reasons.push(`${screen.escapeCount} escapes (max ${thresholds.maxEscapes})`)
  // Structural fidelity saturates quickly, so it is reported and gates only when a minimum is set.
  if (typeof thresholds.minFidelity === 'number' && screen.fidelity < thresholds.minFidelity)
    reasons.push(
      `fidelity ${Math.round(screen.fidelity * 100)}% (min ${Math.round(thresholds.minFidelity * 100)}%)`
    )
  if (
    typeof thresholds.minVisual === 'number' &&
    typeof screen.visual === 'number' &&
    screen.visual < thresholds.minVisual
  )
    reasons.push(`visual ${screen.visual} (min ${thresholds.minVisual})`)
  if (screen.axe > thresholds.maxAxe) reasons.push(`${screen.axe} axe violations`)
  if (screen.overflow > 0) reasons.push(`${screen.overflow} renders overflow the viewport`)
  return { pass: reasons.length === 0, reasons }
}

/** A check's `name` or `text`: `/…/flags` is a regular expression, anything else exact text. */
export function toMatcher(value) {
  if (typeof value !== 'string') return value
  const match = /^\/(.+)\/([a-z]*)$/.exec(value)
  return match ? new RegExp(match[1], match[2]) : value
}

/** Validates a reference file and returns its checks. */
export function parseReference(json, id) {
  const reference = JSON.parse(json)
  const problems = []
  if (reference.id !== id) problems.push(`id is ${reference.id}, expected ${id}`)
  if (!['phone', 'desktop'].includes(reference.form)) problems.push('form must be phone or desktop')
  if (!reference.viewport?.width || !reference.viewport?.height)
    problems.push('viewport needs width and height')
  if (!Array.isArray(reference.checks) || reference.checks.length < 5)
    problems.push('needs at least five checks')
  const ids = new Set()
  for (const check of reference.checks ?? []) {
    if (!check.id || ids.has(check.id)) problems.push(`check id missing or repeated: ${check.id}`)
    ids.add(check.id)
    if (!check.role && !check.selector && !check.text)
      problems.push(`${check.id}: needs role, selector or text`)
  }
  if (
    /\b(?:apple|google|stripe|slack|notion|linear|airbnb|spotify|whatsapp|imessage|gmail)\b/i.test(
      json
    )
  ) {
    problems.push('names a real product; describe the pattern instead')
  }
  if (problems.length) throw new Error(`references/${id}.json: ${problems.join('; ')}`)
  return reference
}

/** The visual judge's rubric: criterion → points. */
export const judgeRubric = {
  reference: 35,
  hierarchy: 20,
  spacing: 15,
  surfaces: 15,
  themes: 10,
  polish: 5,
}

/**
 * The prompt for the visual judge. It sees the reference in words and the
 * screenshots in its folder, never the source, so it scores what a person sees.
 * @param {{ title: string, form: string, pattern: string, regions?: string[] }} reference
 * @param {string[]} images file names in the judge's folder
 */
export function judgePrompt(reference, images) {
  return [
    'You are a senior product designer scoring a UI rebuild from screenshots only.',
    `The target is a ${reference.form} screen: ${reference.title}.`,
    '',
    `Reference pattern: ${reference.pattern}`,
    ...(reference.regions?.length
      ? ['', 'Regions the reference has:', ...reference.regions.map(region => `- ${region}`)]
      : []),
    '',
    `Read these images in this folder with the Read tool before scoring: ${images.join(', ')}.`,
    'The first is a contact sheet of the screen in four themes, light and dark; the others are full-size renders.',
    'Judge only what is visible. Do not reward or punish the choice of theme, brand colour or sample copy.',
    '',
    'Score each criterion with an integer from 0 to its maximum:',
    `- reference (${judgeRubric.reference}): does it read as the reference pattern, with every region present, in the right place and proportion?`,
    `- hierarchy (${judgeRubric.hierarchy}): is the most important thing the most prominent, with a clear reading order?`,
    `- spacing (${judgeRubric.spacing}): consistent density, alignment and rhythm; nothing cramped, stranded or misaligned.`,
    `- surfaces (${judgeRubric.surfaces}): type scale, colour and surfaces used with restraint; boundaries not doubled; legible contrast.`,
    `- themes (${judgeRubric.themes}): does it hold up in every theme and mode on the contact sheet?`,
    `- polish (${judgeRubric.polish}): would it pass as a shipped product screen?`,
    '',
    'Reply with only a JSON object, no prose and no code fence:',
    '{"scores":{"reference":0,"hierarchy":0,"spacing":0,"surfaces":0,"themes":0,"polish":0},"issues":["the most important visible problems, most severe first, each under 25 words"]}',
  ].join('\n')
}

/**
 * Parses and validates the judge's reply.
 * @returns {{ total: number, scores: Record<string, number>, issues: string[] }}
 */
export function parseJudge(text) {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end < start) throw new Error('The judge replied without a JSON object')
  const reply = JSON.parse(text.slice(start, end + 1))
  const scores = {}
  for (const [criterion, max] of Object.entries(judgeRubric)) {
    const value = reply.scores?.[criterion]
    if (!Number.isInteger(value) || value < 0 || value > max) {
      throw new Error(
        `The judge scored ${criterion} ${value}; expected an integer from 0 to ${max}`
      )
    }
    scores[criterion] = value
  }
  const issues = Array.isArray(reply.issues)
    ? reply.issues.filter(issue => typeof issue === 'string').slice(0, 8)
    : []
  return { issues, scores, total: Object.values(scores).reduce((sum, value) => sum + value, 0) }
}
