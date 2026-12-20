import { describe, expect, it } from 'vitest'
import calloutRecipe from '../../design/components/mdx-callout/recipe.json'
import proseRecipe from '../../design/components/mdx-prose/recipe.json'
import mediaRecipe from '../../design/components/mdx-media/recipe.json'
import { mdxStyles, mdxTypography } from './mdx-styles'
import { articleNarrowProse } from './variants/article-narrow'
import { docMdxStyles } from './variants/docs'

describe('mdxStyles', () => {
  it('root is a non-empty string', () => {
    expect(mdxStyles.root).toBeTruthy()
    expect(typeof mdxStyles.root).toBe('string')
  })

  it('headings has h1-h6', () => {
    for (const key of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const) {
      expect(mdxStyles.headings[key]).toBeTruthy()
    }
  })

  it('content has expected keys', () => {
    const expectedKeys = [
      'link',
      'strong',
      'pre',
      'code',
      'table',
      'img',
      'blockquote',
      'ul',
      'ol',
      'li',
      'hr',
    ]
    for (const key of expectedKeys) {
      expect(mdxStyles.content).toHaveProperty(key)
    }
  })

  it('spacing has expected keys', () => {
    const expectedKeys = ['component', 'media', 'mediaLg', 'mediaSm']
    for (const key of expectedKeys) {
      expect(mdxStyles.spacing).toHaveProperty(key)
    }
  })

  it('keeps article paragraph and list item typography on the same recipe', () => {
    expect(mdxStyles.text.paragraph).toContain(mdxTypography.articleBody)
    expect(mdxStyles.content.li).toBe(mdxTypography.articleBody)
  })

  it('marks the narrow and docs variants with the mdx-prose class hooks', () => {
    expect(articleNarrowProse).toBe('mdx-narrow')
    expect(docMdxStyles.root.split(' ')).toContain('mdx-docs')
  })

  it('never expresses prose leading as a fixed step', () => {
    // `text-base` is `15px * --typography-scale`; a fixed leading would freeze while the text
    // grows, cramping as the user scales type up. Every leading in the prose recipe is a ratio or a
    // typography line height.
    for (const rule of proseRecipe.rules) {
      const leading = (rule.properties as Record<string, unknown> | undefined)?.['line-height']
      if (leading === undefined) continue
      expect(typeof leading === 'number' || JSON.stringify(leading).includes('typography')).toBe(
        true
      )
    }
  })

  it('supports explicit column, wide, and bleed width intent in the narrow and docs variants', () => {
    // Narrow centres the columns on its centred text; docs starts them where its prose starts.
    const placement = (part: string, variant: string): unknown => {
      const rule = proseRecipe.rules.find(r => {
        const when = (r as { when?: { variant?: string | string[] } }).when?.variant
        return (
          r.part === part && (when === variant || (Array.isArray(when) && when.includes(variant)))
        )
      })
      return (rule?.properties as Record<string, unknown> | undefined)?.['margin-inline']
    }
    for (const part of ['width-column', 'width-wide']) {
      expect(placement(part, 'narrow')).toEqual({ keyword: 'auto' })
      expect(placement(part, 'docs')).toBe(0)
    }
    expect(placement('width-bleed', 'narrow')).toBe(0)
    expect(placement('width-bleed', 'docs')).toBe(0)
  })

  it('keeps the two figcaption paths in sync', () => {
    // Captions reach the page two ways: the component mapping (markdown images and MediaCaption)
    // and the article's rules for raw JSX `<figure><figcaption>`. The mdx-media recipe draws both
    // and they must render the same caption; they had drifted on text alignment.
    const rule = (part: string) => mediaRecipe.rules.find(r => r.part === part)?.properties
    expect(mdxStyles.content.figcaption).toBe('mdx-figcaption')
    expect(rule('caption')).toBeDefined()
    expect(rule('raw-caption')).toEqual(rule('caption'))
  })

  it('sets the media rhythm on the image paragraph, not on the image recipe', () => {
    // `mdxStyles.content.img` is in the media flow, which cancels its own margins where it opens or
    // closes its container: remark always wraps a markdown image in a <p> where it is the only
    // child, so it is both first and last. The narrow article's picture paragraph carries the
    // spacing, in both the bare and the lightbox-wrapped shapes.
    expect(mdxStyles.content.img).toBe(mdxStyles.spacing.media)
    expect(proseRecipe.rules.some(r => r.part === 'narrow-image-paragraph')).toBe(true)
  })

  it('points the text measure at the narrow column so figcaptions match the prose', () => {
    const rule = proseRecipe.rules.find(
      r => JSON.stringify(r.when) === JSON.stringify({ variant: 'narrow' }) && r.slots
    )
    expect(rule?.slots).toEqual({ measure: { dim: [36, 'rem'] } })
  })

  it('leaves horizontal table scrolling to the DS table container', () => {
    // The wrapper only clips to its own radius; `.a63-Table-container` inside it
    // is the real scroller, so an overflow here never scrolled.
    expect(mdxStyles.content.tableWrapper).not.toContain('overflow-x-auto')
  })

  it('keeps callout paragraph and list item typography on the compact recipe', () => {
    // The callout's recipe sets the paragraphs and list items inside it in its compact type, over
    // the MDX prose: base and relaxed, the list items in the callout's own colour.
    const rule = (part: string) => calloutRecipe.rules.find(r => r.part === part)?.properties
    expect(rule('paragraph')).toMatchObject({ 'line-height': 1.625 })
    expect(rule('list-item')).toMatchObject({
      'line-height': 1.625,
      color: { keyword: 'currentColor' },
    })
  })
})
