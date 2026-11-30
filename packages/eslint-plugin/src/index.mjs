/**
 * @atom63/eslint-plugin: rules that keep screen code on the Atom63 design
 * system. Each rule reports a finding of the same pure functions the design
 * system's own checks use (`check:craft`, the replication benchmark), so what a
 * consumer's lint reports and what the benchmark counts are one thing.
 *
 * Usage (flat config):
 *   import atom63 from '@atom63/eslint-plugin'
 *   export default [atom63.configs.recommended]
 */
import noRawControl from './rules/no-raw-control.mjs'

const plugin = {
  meta: { name: '@atom63/eslint-plugin', version: '0.0.0' },
  rules: {
    'no-raw-control': noRawControl,
  },
  configs: {},
}

plugin.configs.recommended = {
  name: '@atom63/recommended',
  files: ['**/*.tsx', '**/*.jsx'],
  plugins: { atom63: plugin },
  rules: {
    'atom63/no-raw-control': 'error',
  },
}

export default plugin
