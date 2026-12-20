/**
 * Doc-specific overrides layered on top of mdxStyles.root: the class hook of the mdx-prose recipe's
 * `docs` variant (packages/design/components/mdx-prose), the denser reference type and block rhythm
 * of the component catalog and reference pages. `ds-doc` marks a docs page for the docs app.
 */
export const docMdxStyles = {
  root: 'ds-doc mdx-docs max-w-none',
} as const
