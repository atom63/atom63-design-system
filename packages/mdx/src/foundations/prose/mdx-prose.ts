/**
 * The article root of MDX prose (packages/design/components/mdx-prose): the element that carries
 * `mdxStyles.root` names itself as the prose root, so the contract's slot is the one it renders.
 */
export const mdxProseRootProps = { 'data-slot': 'mdx' } as const
