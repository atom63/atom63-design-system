import * as ui from '@atom63/ui-react'
import * as calendar from '@atom63/ui-react/calendar'
import * as chart from '@atom63/ui-react/chart'
import * as desktop from '@atom63/ui-react/desktop'
import * as media from '@atom63/ui-react/media'
import { describe, expect, it } from 'vitest'

import { PAGES } from '../../lib/doc-pages'
import { HABIT_ROWS } from './habits'
import { knobPoster, LOOKS, switchPoster } from './knob/looks'
import { PACKAGE_PARTS } from './package-parts'

const pictures = new Set(
  Object.keys(import.meta.glob('../../../public/landing/*.webp', { query: '?url' })).map(file =>
    file.replace('../../../public', '')
  )
)

describe('the homepage', () => {
  // The pictures stand in until the model is drawn. `node scripts/landing-posters.mjs` makes them.
  it.each(LOOKS.map(({ id }) => id))('has every picture for %s', look => {
    for (const url of [knobPoster(look), switchPoster(look, false), switchPoster(look, true)]) {
      expect(pictures).toContain(url)
    }
  })

  it('names only parts the package exports', () => {
    const exported = new Set(
      [ui, calendar, chart, desktop, media].flatMap(entry => Object.keys(entry))
    )
    const missing = PACKAGE_PARTS.flatMap(({ parts }) => parts).filter(
      part => !exported.has(part.export)
    )
    expect(missing).toEqual([])
  })

  it('links every part to a page of the docs', () => {
    const slugs = PACKAGE_PARTS.flatMap(({ parts }) => parts).map(part => part.page)
    expect(slugs.filter(slug => !(slug in PAGES))).toEqual([])
  })

  it('compares only habits that differ', () => {
    expect(HABIT_ROWS.length).toBeGreaterThan(0)
    for (const row of HABIT_ROWS) {
      expect(JSON.stringify(row.on.macos), row.name).not.toBe(JSON.stringify(row.on.windows))
    }
  })
})
