/**
 * What the rules know about the design system, generated from its sources by
 * `pnpm --filter @atom63/eslint-plugin generate:data`: token names and tiers,
 * the Tailwind color roles, the deprecated values of component props, and the
 * parts a component requires inside another, and the parts a recipe styles
 * only inside its root.
 */
import { readFileSync } from 'node:fs'

const data = JSON.parse(
  readFileSync(new URL('../../generated/rule-data.json', import.meta.url), 'utf8')
)

export const knownTokens = new Set(data.knownTokens)
export const roles = data.roles
export const tiers = new Map(Object.entries(data.tiers))
export const nearestPublic = data.nearestPublic
export const publicHints = data.publicHints
export const deprecatedValues = data.deprecatedValues
export const requiredParts = data.requiredParts
export const scopedParts = data.scopedParts
