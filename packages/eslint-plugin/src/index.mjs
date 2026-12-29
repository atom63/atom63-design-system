/**
 * @atom63/eslint-plugin: rules that keep screen code on the Atom63 design
 * system. Each rule reports findings of the same pure functions the design
 * system's own checks use (`check:craft`, the replication benchmark, the vibe
 * measures), so what a consumer's lint reports and what the benchmark counts
 * are one thing.
 *
 * Usage (flat config):
 *   import atom63 from '@atom63/eslint-plugin'
 *   export default [...atom63.configs.recommended]
 */
import { readFileSync } from 'node:fs'

import * as craft from './rules/craft.mjs'
import { completeComposition, partWithinRoot } from './rules/composition.mjs'
import * as escapes from './rules/escapes.mjs'
import * as labels from './rules/labels.mjs'
import noDeprecatedValue from './rules/no-deprecated-value.mjs'
import * as warnings from './rules/warnings.mjs'

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

const rules = {
  'no-raw-control': escapes.noRawControl,
  'no-component-override': escapes.noComponentOverride,
  'no-reach-in-selector': escapes.noReachInSelector,
  'no-raw-value': escapes.noRawValue,
  'no-inline-style': escapes.noInlineStyle,
  'raw-color': craft.rawColor,
  'physical-properties': craft.physicalProperties,
  'focus-visible': craft.focusVisible,
  'focus-ring-outline': craft.focusRingOutline,
  'mode-branch': craft.modeBranch,
  'unknown-token': craft.unknownToken,
  'token-role': craft.tokenRole,
  'internal-token': craft.internalToken,
  'internal-primitive': craft.internalPrimitive,
  'grid-columns': craft.gridColumns,
  'native-scroll': craft.nativeScroll,
  'raw-z-index': craft.rawZIndex,
  'raw-motion': craft.rawMotion,
  'raw-shadow': craft.rawShadow,
  'no-deprecated-value': noDeprecatedValue,
  'icon-button-label': labels.iconButtonLabel,
  'complete-composition': completeComposition,
  'part-within-root': partWithinRoot,
  'single-primary': warnings.singlePrimary,
  'ghost-needs-tone': warnings.ghostNeedsTone,
}

/** Rules that read class strings and tokens, in any script file. */
const sourceRules = [
  'raw-color',
  'physical-properties',
  'focus-visible',
  'focus-ring-outline',
  'mode-branch',
  'unknown-token',
  'token-role',
  'internal-token',
  'grid-columns',
  'native-scroll',
]
/** Rules that read JSX. */
const jsxRules = [
  'no-raw-control',
  'no-component-override',
  'no-reach-in-selector',
  'no-raw-value',
  'no-inline-style',
  'no-deprecated-value',
  'icon-button-label',
  'complete-composition',
  'part-within-root',
]
const warningRules = ['single-primary', 'ghost-needs-tone']
/** Source rules that warn in `recommended` while consumers migrate; errors in `strict`. */
const sourceWarningRules = ['internal-primitive', 'raw-z-index', 'raw-motion', 'raw-shadow']

const plugin = {
  meta: { name: '@atom63/eslint-plugin', version: manifest.version },
  rules,
  configs: {},
}

const config = (name, severity, warningSeverity) => [
  {
    name: `@atom63/${name}/source`,
    files: ['**/*.{js,jsx,mjs,ts,tsx,mts}'],
    plugins: { atom63: plugin },
    rules: Object.fromEntries([
      ...sourceRules.map(rule => [`atom63/${rule}`, severity]),
      ...sourceWarningRules.map(rule => [`atom63/${rule}`, warningSeverity]),
    ]),
  },
  {
    name: `@atom63/${name}/jsx`,
    files: ['**/*.{jsx,tsx}'],
    plugins: { atom63: plugin },
    rules: Object.fromEntries([
      ...jsxRules.map(rule => [`atom63/${rule}`, severity]),
      ...warningRules.map(rule => [`atom63/${rule}`, warningSeverity]),
    ]),
  },
]

plugin.configs.recommended = config('recommended', 'error', 'warn')
plugin.configs.strict = config('strict', 'error', 'error')
plugin.configs.migrate = config('migrate', 'warn', 'warn')

export default plugin
