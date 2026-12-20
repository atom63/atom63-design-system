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
 * 2. Root selectors (below) — apply to raw JSX written directly in MDX files
 *    (e.g. <figure><video ... /></figure>). These bypass the component mapping,
 *    so styles must be applied via descendant selectors on the root wrapper.
 *
 * When changing spacing/styles for media or figures, update BOTH paths or the
 * styling will be inconsistent between markdown syntax and raw JSX usage.
 */

/* Body text reads from the mdx-prose recipe (packages/design/components/mdx-prose): `mdx-body` sets
 * paragraphs and list items secondary at the base size with a relaxed 1.625 leading (a ratio, so it
 * follows the `--typography-scale` personalization axis), and `mdx-p` spaces paragraphs. */
export const mdxTypography = {
  articleBody: 'mdx-body',
  articleBodySpacing: 'mdx-p',
} as const

export const mdxStyles = {
  // wrapper you put around MDX content container (highly recommended)
  // Note: .not-mdx, .example-container, and .component-preview will opt-out of all typography styles
  root: [
    // `.mdx` is the class hook; foundation color lives in mdx-blocks.css
    // (`.mdx { color: var(--a63-text-primary) }`). Color/surface/border/radius
    // for raw-JSX figures + media are likewise in mdx-blocks.css so this layer
    // needs no Tailwind utility generation. Only geometry stays as utilities.
    'mdx',
    // Raw JSX figures bypass component mapping — spacing via root selectors.
    // (figure>video|img|iframe|figcaption color/border/radius → mdx-blocks.css)
    '[&_figure]:my-8 [&_figure:first-child]:mt-0 [&_figure:last-child]:mb-0 sm:[&_figure]:my-10',
    '[&_figure:not(.not-prose)>figcaption]:mx-auto [&_figure:not(.not-prose)>figcaption]:mt-2 [&_figure:not(.not-prose)>figcaption]:max-w-[var(--mdx-measure,42rem)] [&_figure:not(.not-prose)>figcaption]:text-center [&_figure:not(.not-prose)>figcaption]:text-xs [&_figure:not(.not-prose)>figcaption]:leading-snug [&_figure:not(.not-prose)>figcaption]:text-balance',
    // Reset only the live demo wrapper; rendered components keep their own internal rhythm.
    '[&_.example-container_.not-mdx]:!m-0',
    '[&_.not-mdx:not(.example-container):not(.callout):not(.mdx-block):not(.mdx-page-meta):not(.mdx-page-nav):not([data-media])]:!m-0',
    '[&_.not-mdx>a]:!no-underline',
    '[&>.callout+.callout]:mt-4',
    '[&_.foundation-preview_p]:!m-0 [&_.foundation-preview_p]:![font-size:unset] [&_.foundation-preview_p]:![line-height:unset]',
    // .example-container — MDX typography is suppressed via React Context (useMdxStyle hook),
    // so no CSS overrides are needed here. Components inside control their own styles.
  ].join(' '),

  spacing: {
    block: 'my-6 first:mt-0 last:mb-0 sm:my-8',
    component: 'my-5 first:mt-0 last:mb-0',
    media: 'my-8 first:mt-0 last:mb-0 sm:my-10',
    mediaLg: 'my-12 first:mt-0 last:mb-0 sm:my-16',
    mediaSm: 'my-6 first:mt-0 last:mb-0',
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

  // The content elements: the prose ones are mdx-prose class hooks (see headings above). Tables and
  // media still pair a base.css hook with layout utilities until they draw from the recipe too.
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

    // tables (wrap recommended)
    /* Clips to the wrapper's own radius/border only. The horizontal scroller is
     * the DS Table's `.a63-Table-container` inside it, so an `overflow-x-auto`
     * here never scrolled — its scrollWidth always equalled its clientWidth. */
    tableWrapper: 'mdx-table-wrapper mt-6 w-full overflow-hidden sm:mt-8',
    table: 'w-full border-collapse text-sm',
    thead: 'mdx-thead',
    tbody: '[&_tr:last-child]:border-0',
    tr: 'mdx-tr transition-colors',
    th: 'mdx-th h-9 px-3 text-start align-middle font-semibold',
    td: 'mdx-td px-3 py-2 align-middle',
    caption: 'mdx-caption mt-3 text-balance text-xs',

    // media — vertical rhythm aligned with spacing.media / mediaLg tokens
    // (rounded/border color for iframe/video via `.mdx-media-framed` recipe)
    img: 'my-8 rounded-xl first:mt-0 last:mb-0 sm:my-10',
    figure: 'my-8 first:mt-0 last:mb-0 sm:my-10',
    /* A caption labels the media above it, so it sits close and reads quiet.
     * `leading-relaxed` (1.625) is prose leading: on a one-line caption its
     * half-leading added ~4px of dead space on top of the margin, so a 12px gap
     * measured ~16px optically and the caption drifted free of its own image.
     * `snug` + `mt-2` lands it at ~10px. Ratio leading, never a fixed step. */
    figcaption:
      'mdx-figcaption mx-auto mt-2 max-w-[var(--mdx-measure,42rem)] text-center text-xs leading-snug text-balance',
    iframe: 'mdx-media-framed my-8 first:mt-0 last:mb-0 w-full rounded-xl sm:my-10',
    video: 'mdx-media-framed my-8 first:mt-0 last:mb-0 w-full rounded-xl sm:my-10',
    audio: 'my-8 first:mt-0 last:mb-0 w-full sm:my-10',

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

  layout: {
    callout: {
      // Scoped classes are written out literally, never composed by a helper:
      // Tailwind's scanner is static, so a class assembled at runtime is never
      // seen and no rule is generated for it.
      // The box itself draws from the mdx-callout recipe (blocks/callout/callout.css). Its flow
      // margins and its paragraph and list spacing stay here, with the MDX prose utilities that
      // would otherwise outrank them, until the prose draws from a recipe.
      base: `my-4 first:mt-0 last:mb-0 sm:my-5 [&_p]:mt-1.5 [&_p]:text-base [&_p]:leading-relaxed [&_p:first-child]:mt-0 [&_ul]:mt-1.5 [&_ul]:space-y-1 [&_ol]:mt-1.5 [&_ol]:space-y-1 [&_li]:text-base [&_li]:leading-relaxed [&_li]:text-inherit`,
    },
  },
} as const

export type CalloutType = 'info' | 'warning' | 'error' | 'success'
