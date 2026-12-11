import { plainValueHint } from '../data/plain-values.mjs'
import { nearestPublic, publicHints, tiers } from './data.mjs'

/**
 * What to use instead of an internal token: the public token with the same
 * value, which a fix can swap in, or the closest public choice, whose value
 * differs, or a plain value where the system means one (`z-10` for
 * `--z-layer-base`). A write is never pointed at a read-only token.
 * @param {string} match the token as found; a trailing `:` marks a write
 * @param {string} fallback the hint when the system has no suggestion
 */
export function publicSuggestion(match, fallback) {
  const name = match.replace(/:$/, '')
  const isWrite = match.endsWith(':')
  const usable = token => token && !(isWrite && tiers.get(token)?.readOnly)
  const exact = nearestPublic[name]
  if (usable(exact)) return { hint: ` Use \`${exact}\`, which has the same value.`, exact }
  const closest = publicHints[name]
  if (usable(closest)) {
    return {
      hint: ` The closest public choice is \`${closest}\`; its value differs, so check the result.`,
    }
  }
  return { hint: plainValueHint(name) ?? fallback }
}
