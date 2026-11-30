import { describe, expect, it } from 'vitest'
import { site } from '../src/lib/site-meta'
import {
  areaLabel,
  clip,
  pageHtml,
  pageMetaFromMarkdown,
  plainText,
  robotsTxt,
  sitemapXml,
} from './page-meta'

const html = `<head>
    <title>Design System | ATOM63</title>
    <meta
      name="description"
      content="old"
    />
    <meta property="og:url" content="https://system.atom63.io" />
    <meta property="og:title" content="old" />
    <meta property="og:description" content="old" />
    <meta name="twitter:title" content="old" />
    <meta name="twitter:description" content="old" />
    <meta property="og:image" content="https://system.atom63.io/og.png" />
    <meta name="twitter:image" content="https://system.atom63.io/og.png" />
  </head>`

describe('page meta', () => {
  it('reads the title from the heading and the description from the first paragraph', () => {
    const meta = pageMetaFromMarkdown(
      '# Theme builder\n\nPick a [theme](/themes) and **see** `Button` change.\n\n## More',
      'Fallback'
    )
    expect(meta).toEqual({
      description: 'Pick a theme and see Button change.',
      title: 'Theme builder',
    })
  })

  it('falls back to the label and the site description', () => {
    expect(pageMetaFromMarkdown('', 'Label')).toEqual({
      description: site.description,
      title: 'Label',
    })
  })

  it('strips inline markdown and clips at a word', () => {
    expect(plainText('![x](a.png) a [link](b) `code`')).toBe('a link code')
    expect(clip('one two three', 9)).toBe('one two…')
    expect(clip('short', 9)).toBe('short')
  })

  it('writes the page title, description, URL and canonical link into the head', () => {
    const page = pageHtml(html, '/themes/theme-builder', {
      description: 'Pick "a" theme',
      title: 'Theme builder',
    })
    expect(page).toContain('<title>Theme builder | Design System | ATOM63</title>')
    expect(page).toContain('content="Pick &quot;a&quot; theme"')
    expect(page).toContain(
      '<meta property="og:url" content="https://system.atom63.io/themes/theme-builder"'
    )
    expect(page).toContain(
      '<meta name="twitter:title" content="Theme builder | Design System | ATOM63"'
    )
    expect(page).toContain(
      '<link rel="canonical" href="https://system.atom63.io/themes/theme-builder" />'
    )
    expect(page).not.toContain('content="old"')
  })

  it('points a docs page at its own social card and keeps the brand card on the landing page', () => {
    const page = pageHtml(html, '/themes/theme-builder', { description: 'd', title: 't' })
    expect(page).toContain(
      '<meta property="og:image" content="https://system.atom63.io/og/themes/theme-builder.png"'
    )
    expect(page).toContain(
      '<meta name="twitter:image" content="https://system.atom63.io/og/themes/theme-builder.png"'
    )
    expect(pageHtml(html, '/', null)).toContain('content="https://system.atom63.io/og.png"')
    expect(areaLabel('/components/component-button')).toBe('Components')
    expect(areaLabel('/')).toBeUndefined()
  })

  it('lists every route in the sitemap and keeps previews out of crawlers', () => {
    expect(sitemapXml(['/', '/start'])).toContain('<loc>https://system.atom63.io/start</loc>')
    expect(robotsTxt()).toContain('Disallow: /preview/')
    expect(robotsTxt()).toContain('Sitemap: https://system.atom63.io/sitemap.xml')
  })
})
