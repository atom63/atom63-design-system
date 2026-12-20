/**
 * Narrow prose: text constrained to reading width, blocks and media full width. The class hook of
 * the mdx-prose recipe's `narrow` variant (packages/design/components/mdx-prose): the article's
 * text measure is the 36rem narrow column, so captions and column blocks match the prose; tables
 * and highlighted code take the wide column; examples, figures, media and paragraphs that hold
 * only a picture take the full width. Applied via ArticleMDXContentProvider (variant `narrow`).
 */
export const articleNarrowProse = 'mdx-narrow'
