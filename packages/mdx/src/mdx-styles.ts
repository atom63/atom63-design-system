/**
 * MDX STYLES - Consolidated style definitions
 * Extracted to separate file to avoid circular dependencies
 *
 * IMPORTANT: Two styling paths exist for MDX elements:
 *
 * 1. Component mapping (mdxComponents) — applies to markdown syntax (e.g. ![alt](src))
 *    and lowercase HTML tags that MDX routes through the provider. Styles live in
 *    `mdxStyles.content.*` and are applied via `cn()` in each component.
 *
 * 2. The article root — raw JSX written directly in MDX files
 *    (e.g. <figure><video ... /></figure>) bypasses the component mapping, so the
 *    mdx-prose and mdx-media recipes draw it through descendant rules on `.mdx`.
 *
 * Both paths are parts of the same recipes (packages/design/components/mdx-prose and
 * mdx-media); change a raw-JSX part with its mapped twin, or the two drift.
 */

/* Body text reads from the mdx-prose recipe (packages/design/components/mdx-prose): `mdx-body` sets
 * paragraphs and list items secondary at the base size with a relaxed 1.625 leading (a ratio, so it
 * follows the `--typography-scale` personalization axis), and `mdx-p` spaces paragraphs. */
export const mdxTypography = {
  articleBody: 'mdx-body',
  articleBodySpacing: 'mdx-p',
} as const

export const mdxStyles = {
  // The article root: the class hook of the mdx-prose recipe, which sets the text colour and the
  // measures and holds the article's rules for raw JSX (its body text, figures and their media).
  root: 'mdx',

  // The rhythm of blocks in the article flow, as mdx-prose class hooks (packages/design/components/mdx-prose):
  // a block, a component and media of three sizes, each with no gap where it opens or closes its
  // container.
  spacing: {
    block: 'mdx-flow-block',
    component: 'mdx-flow-component',
    media: 'mdx-flow-media',
    mediaLg: 'mdx-flow-media-lg',
    mediaSm: 'mdx-flow-media-sm',
  },

  // Headings, body text and the content elements below are class hooks of the mdx-prose recipe
  // (packages/design/components/mdx-prose, generated into foundations/prose/mdx-prose.css).
  headings: {
    h1: 'mdx-h1',
    h2: 'mdx-h2',
    h3: 'mdx-h3',
    h4: 'mdx-h4',
    h5: 'mdx-h5',
    h6: 'mdx-h6',
  },

  text: {
    paragraph: `${mdxTypography.articleBody} ${mdxTypography.articleBodySpacing}`,
    lead: 'mdx-lead',
    small: 'mdx-small',
  },

  // The content elements: class hooks of the mdx-prose and mdx-media recipes.
  content: {
    link: 'mdx-link',

    strong: 'mdx-strong',
    em: 'mdx-em',
    del: 'mdx-del',
    ins: 'mdx-ins',

    inlineCode: 'mdx-inline-code',

    // code blocks (pre) without highlighting, and the code inside them
    pre: 'mdx-pre',
    code: 'mdx-pre-code',

    blockquote: 'mdx-blockquote',

    ul: 'mdx-ul',
    ol: 'mdx-ol',
    li: mdxTypography.articleBody,

    hr: 'mdx-hr',

    kbd: 'mdx-kbd',

    // tables: the plate and its parts are mdx-prose hooks; the horizontal scroller is the DS
    // Table's own container inside the plate, which draws the scroll shadows.
    tableWrapper: 'mdx-table-wrapper',
    table: 'mdx-table',
    thead: 'mdx-thead',
    tbody: 'mdx-tbody',
    tr: 'mdx-tr',
    th: 'mdx-th',
    td: 'mdx-td',
    caption: 'mdx-caption',

    // media: mdx-media hooks (packages/design/components/mdx-media) in the media rhythm
    img: 'mdx-flow-media',
    figure: 'mdx-flow-media',
    figcaption: 'mdx-figcaption',
    iframe: 'mdx-media-framed mdx-media-embed mdx-flow-media',
    video: 'mdx-media-framed mdx-media-embed mdx-flow-media',
    audio: 'mdx-media-audio mdx-flow-media',

    details: 'mdx-details',
    summary: 'mdx-summary',

    mark: 'mdx-mark',
    sub: 'mdx-sub',
    sup: 'mdx-sup',
    abbr: 'mdx-abbr',
    cite: 'mdx-cite',
    dfn: 'mdx-dfn',
    time: 'mdx-time',
    var: 'mdx-var',
    samp: 'mdx-samp',
    output: 'mdx-output',
  },
} as const

export type CalloutType = 'info' | 'warning' | 'error' | 'success'
