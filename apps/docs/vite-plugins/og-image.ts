import fs from 'node:fs/promises'
import path from 'node:path'

import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'

import {
  LOCKUP,
  SYMBOL_SVG,
  WORDMARK_SVG,
  type SvgData,
} from '../../../packages/brand/src/logo/primitives'

export const OG_WIDTH = 1200
export const OG_HEIGHT = 630

/**
 * The card's colours, as fixed values: a social card is an image rendered
 * once at build time, so it cannot read the site's tokens. They follow the
 * dark theme: page, primary and secondary text, and a hairline.
 */
const COLORS = {
  page: '#0b0b0c',
  glow: '#1d1d22',
  text: '#f5f5f6',
  muted: '#a1a1aa',
  line: '#27272a',
} as const

export type OgCard = {
  /** The docs area, such as "Components". Left out for the landing page. */
  eyebrow?: string
  title: string
  description: string
}

type Node = {
  type: string
  props: Record<string, unknown> & { children?: Node | string | Array<Node | string> }
}

function h(
  type: string,
  style: Record<string, unknown>,
  children?: Node['props']['children'],
  props: Record<string, unknown> = {}
): Node {
  return { type, props: { ...props, style, children } }
}

function svgDataUri({ path: d, viewBox, fillRule }: SvgData, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><path fill="${color}" fill-rule="${fillRule}" d="${d}"/></svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

/** The symbol's height on the card. A multiple of five keeps the logo's parts on whole pixels. */
const LOGO_HEIGHT = 45

/** `AppLogo`'s horizontal logo, which satori cannot render from the component. */
function logo(): Node {
  const wordmarkHeight = LOGO_HEIGHT * LOCKUP.horizontal.wordmarkHeight
  const [, , boxWidth = 1, boxHeight = 1] = WORDMARK_SVG.viewBox.split(' ').map(Number)
  const wordmarkWidth = (wordmarkHeight * boxWidth) / boxHeight
  return h(
    'div',
    { display: 'flex', alignItems: 'center', gap: LOGO_HEIGHT * LOCKUP.horizontal.gap },
    [
      h('img', { width: LOGO_HEIGHT, height: LOGO_HEIGHT }, undefined, {
        src: svgDataUri(SYMBOL_SVG, COLORS.text),
        width: LOGO_HEIGHT,
        height: LOGO_HEIGHT,
      }),
      h('img', { width: wordmarkWidth, height: wordmarkHeight }, undefined, {
        src: svgDataUri(WORDMARK_SVG, COLORS.text),
        width: wordmarkWidth,
        height: wordmarkHeight,
      }),
    ]
  )
}

/** Cuts text to `length` characters at a word boundary. */
function shorten(text: string, length: number): string {
  if (text.length <= length) return text
  const cut = text.slice(0, length)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:]$/, '')}…`
}

function card({ eyebrow, title, description }: OgCard): Node {
  const titleSize = title.length > 40 ? 64 : 80
  return h(
    'div',
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: 72,
      backgroundColor: COLORS.page,
      backgroundImage: `radial-gradient(circle at 85% 0%, ${COLORS.glow} 0%, ${COLORS.page} 60%)`,
      color: COLORS.text,
      fontFamily: 'Geist',
    },
    [
      h('div', { display: 'flex', alignItems: 'center', gap: 20 }, [
        logo(),
        h('div', { fontSize: 26, color: COLORS.muted, marginLeft: 4 }, 'Design System'),
      ]),
      h('div', { display: 'flex', flexDirection: 'column', gap: 24 }, [
        ...(eyebrow ? [h('div', { fontSize: 28, color: COLORS.muted }, eyebrow)] : []),
        h(
          'div',
          { fontSize: titleSize, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2 },
          shorten(title, 70)
        ),
        h(
          'div',
          { fontSize: 30, lineHeight: 1.4, color: COLORS.muted, maxWidth: 960 },
          shorten(description, 130)
        ),
      ]),
      h(
        'div',
        {
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: `1px solid ${COLORS.line}`,
          paddingTop: 24,
          fontSize: 24,
          color: COLORS.muted,
        },
        [h('div', {}, 'system.atom63.io'), h('div', {}, 'React')]
      ),
    ]
  )
}

type Font = { name: string; data: Buffer; weight: 400 | 600; style: 'normal' }

let fonts: Promise<Font[]> | undefined

/** Geist from the `geist` package the site already uses. */
function loadFonts(appRoot: string): Promise<Font[]> {
  fonts ??= (async () => {
    // `geist` exports no package.json, so read its files through the app's node_modules.
    const dir = path.join(appRoot, 'node_modules/geist/dist/fonts/geist-sans')
    const [regular, semibold] = await Promise.all([
      fs.readFile(path.join(dir, 'Geist-Regular.ttf')),
      fs.readFile(path.join(dir, 'Geist-SemiBold.ttf')),
    ])
    return [
      { name: 'Geist', data: regular, weight: 400, style: 'normal' },
      { name: 'Geist', data: semibold, weight: 600, style: 'normal' },
    ]
  })()
  return fonts
}

/** A 1200×630 PNG social card for one page. */
export async function ogImagePng(appRoot: string, input: OgCard): Promise<Buffer> {
  const svg = await satori(card(input) as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: await loadFonts(appRoot),
  })
  return new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } }).render().asPng()
}
