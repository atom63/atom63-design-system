/**
 * The packages the release workflow publishes to npm, in dependency order.
 * Scripts import this list; .github/workflows/release-beta.yml repeats it in
 * PUBLISHED_PACKAGES, and the trusted-publisher table in
 * docs/design-system/release-automation.md and the changeset list in AGENTS.md
 * name the same packages. lib/published-packages.test.mjs keeps all four equal.
 * Adding a package also needs its first publish by hand and a trusted
 * publisher on npm (release-automation.md, "Adding a new package").
 */
export const publishedPackageDirs = [
  'packages/design',
  'packages/styles',
  'packages/ui-foundation',
  'packages/ui-react',
  'packages/mdx',
  'packages/inform',
  'packages/agent',
  'packages/widgets',
  'packages/cli',
  'packages/create',
  'packages/eslint-plugin',
]
