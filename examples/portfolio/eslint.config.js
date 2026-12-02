import atom63 from '@atom63/eslint-plugin'
import tseslint from 'typescript-eslint'

/*
 * `pnpm lint` holds the code to the Atom63 rules: components over raw HTML
 * controls, tokens over literal values, no repainting a component from outside.
 * Each message names what to use instead.
 *
 * The starter is clean, so the rules are errors (`recommended`). To bring in
 * code that has findings, use `atom63.configs.migrate` (warnings) or write a
 * baseline: `eslint -f json . | atom63-lint-baseline > atom63-baseline.json`.
 */
export default [
  { ignores: ['dist'] },
  { files: ['**/*.{ts,tsx}'], languageOptions: { parser: tseslint.parser } },
  ...atom63.configs.recommended,
]
