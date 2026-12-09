/**
 * The craft rubric: taste written as criteria that a design review and a model
 * judge (the E4 vibe runner) score the same way. The criteria are data in
 * `packages/design/rubric/craft-rubric.json`, generated into
 * `craft-rubric.generated.mjs`; this module adds their types, the scoring and
 * the Markdown. The docs page `apps/docs/src/pages/foundation-craft-rubric.mdx`
 * renders from here, so the page, the review and the judge share one source.
 *
 * Plain JavaScript with JSDoc types so a Node script can import it without a
 * build step; the docs app type-checks it through `allowJs`.
 */

import { CRAFT_PASS_MIN_SCORE, craftCriteria } from './craft-rubric.generated.mjs'

export { CRAFT_PASS_MIN_SCORE, craftCriteria }

/** @typedef {1 | 2 | 3} CraftScoreValue */

/**
 * One criterion.
 * @typedef {object} CraftCriterion
 * @property {string} id Stable id; the judge's `criterion` field uses it.
 * @property {string} name Display name; the docs page uses it as the heading.
 * @property {string} definition One sentence: what the criterion asks.
 * @property {Record<CraftScoreValue, string>} levels What a result at each
 *   score looks like, as features a reviewer can point at.
 * @property {string[]} automated Checks that already cover part of the
 *   criterion, and what each one catches.
 * @property {string} judged What is left for the person or the model to judge.
 */

/**
 * One scored criterion, as the judge outputs it: a JSON array of these, one
 * per criterion.
 * @typedef {object} CraftScore
 * @property {string} criterion A criterion id from `craftCriteria`.
 * @property {CraftScoreValue} score
 * @property {string} evidence One or two sentences that name what in the
 *   result earned the score (an element, a class, a state), not an opinion.
 */

/**
 * Checks a judge's output against the rubric and totals it. A result passes
 * when no criterion scores 1; the total is for comparing results.
 * @param {unknown} scores The parsed JSON the judge returned.
 * @returns {{ total: number, max: number, passed: boolean, scores: CraftScore[] }}
 */
export function summarizeCraftScores(scores) {
  if (!Array.isArray(scores)) throw new TypeError('Craft scores must be an array.')
  const ids = new Set(craftCriteria.map(criterion => criterion.id))
  const seen = new Set()
  for (const entry of scores) {
    const { criterion, evidence, score } = entry ?? {}
    if (!ids.has(criterion)) throw new TypeError(`Unknown craft criterion: ${String(criterion)}`)
    if (seen.has(criterion)) throw new TypeError(`Duplicate craft criterion: ${criterion}`)
    if (![1, 2, 3].includes(score)) throw new TypeError(`Score for ${criterion} must be 1, 2 or 3.`)
    if (typeof evidence !== 'string' || !evidence.trim())
      throw new TypeError(`Score for ${criterion} needs evidence.`)
    seen.add(criterion)
  }
  const missing = [...ids].filter(id => !seen.has(id))
  if (missing.length) throw new TypeError(`Missing craft criteria: ${missing.join(', ')}`)

  /** @type {CraftScore[]} */
  const valid = scores
  return {
    max: craftCriteria.length * 3,
    passed: valid.every(entry => entry.score >= CRAFT_PASS_MIN_SCORE),
    scores: valid,
    total: valid.reduce((sum, entry) => sum + entry.score, 0),
  }
}

/**
 * One criterion as Markdown, without its heading: the docs page's Markdown
 * twin and the judge prompt both use it.
 * @param {CraftCriterion} criterion
 */
export function craftCriterionMarkdown(criterion) {
  return [
    criterion.definition,
    '',
    '| Score | What the result shows |',
    '| --- | --- |',
    ...[3, 2, 1].map(
      score => `| ${score} | ${criterion.levels[/** @type {CraftScoreValue} */ (score)]} |`
    ),
    '',
    '**Checked automatically:**',
    '',
    ...criterion.automated.map(line => `- ${line}`),
    '',
    `**Left to judgment:** ${criterion.judged}`,
  ].join('\n')
}

/** The whole rubric as Markdown, one `##` section per criterion. */
export function craftRubricMarkdown() {
  return craftCriteria
    .map(criterion => `## ${criterion.name}\n\n${craftCriterionMarkdown(criterion)}`)
    .join('\n\n')
}
