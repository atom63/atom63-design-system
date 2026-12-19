#!/usr/bin/env node
/**
 * Compares the computed styles of a component between a git ref and the working tree
 * (ADR 0010, Phase 3: "zero visual difference on the web, measured by computed styles per
 * variant, size, state and look"). It renders the same matrix of the component against both
 * trees' CSS in Chromium, forces :hover, :active and :focus-visible through the DevTools
 * protocol, reads every computed property of every part and pseudo-element, and lists each
 * difference. Exit code 1 when anything differs.
 *
 *   node scripts/design-system/compare-computed-styles.mjs [--base origin/main] [--component button] [--custom] [--show 200]
 *
 * Custom properties are left out unless --custom is given: they are how a recipe is written,
 * and a regenerated recipe may write them differently while drawing the same thing. Two
 * colours count as the same when they paint the same 8-bit sRGB, within one step, whatever space
 * Chromium serialises them in.
 *
 * Set PW_CHROMIUM to a Chromium binary where Playwright's own is missing.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright'

import { fromOklab, fromOklch, fromSrgb, toRgba } from '../../packages/design/lib/color.mjs'
import { readThemes } from '../../packages/design/scripts/themes.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

function option(name, fallback) {
  const index = process.argv.indexOf(`--${name}`)
  return index === -1 ? fallback : process.argv[index + 1]
}

/** The looks every case is drawn in: theme × mode, on the default brand ('default' sets none). */
const THEMES = [
  'default',
  ...readThemes()
    .themes.map(theme => theme.id)
    .sort(),
]
const MODES = ['light', 'dark']
const BRANDS = ['blue', 'orange', 'green', 'pink', 'violet', 'rose']

/**
 * How each component is drawn: its markup for one case, and the parts and pseudo-elements
 * to read. A case's `state` is the pseudo-class state forced through DevTools; anything else
 * it carries (an axis value, `on`, `dir`) is the markup's.
 */
/**
 * The 8-bit sRGB paint of a computed value that is one colour, or null. Chromium serialises a
 * colour in the space it was mixed in (`oklch(… none / 0.38)`, `oklab(…)`, `color(srgb …)`), so
 * a recipe that mixes in another space changes the text but not what is drawn. A missing channel
 * paints as 0, as Chromium paints it.
 */
function paintOf(value) {
  const match = /^(rgba?|oklch|oklab|color)\((.*)\)$/.exec(value ?? '')
  if (!match) return null
  let [, fn, body] = match
  if (fn === 'color') {
    if (!body.startsWith('srgb ')) return null
    body = body.slice(5)
  }
  const [channelText, alphaText] = body.split('/').map(t => t.trim())
  const channels = channelText.split(/[\s,]+/).map(t => (t === 'none' ? 0 : Number.parseFloat(t)))
  const alpha = alphaText === undefined ? (channels[3] ?? 1) : Number.parseFloat(alphaText)
  if (channels.slice(0, 3).some(Number.isNaN) || Number.isNaN(alpha)) return null
  const [x, y, z] = channels
  const color =
    fn === 'oklch'
      ? fromOklch(x, y, z, alpha)
      : fn === 'oklab'
        ? fromOklab(x, y, z, alpha)
        : fn === 'color'
          ? fromSrgb(x, y, z, alpha)
          : fromSrgb(x / 255, y / 255, z / 255, alpha)
  const { r, g, b, a } = toRgba(color)
  return [r, g, b, a].map(v => Math.round(v * 255))
}

/** Whether two computed values draw the same: equal text, or one colour painted alike. */
function drawsSame(a, b) {
  if (a === b) return true
  const [pa, pb] = [paintOf(a), paintOf(b)]
  return Boolean(pa && pb && pa.every((v, i) => Math.abs(v - pb[i]) <= 1))
}

const COMPONENTS = {
  button: {
    contract: 'packages/ui-foundation/contracts/components/button.json',
    markup({ variant, size, shape, tone, state }) {
      const disabled = state === 'disabled' || state === 'loading'
      const attributes = [
        'class="a63-Button"',
        'data-slot="button"',
        `data-variant="${variant}"`,
        `data-size="${size}"`,
        `data-shape="${shape}"`,
        `data-tone="${tone}"`,
        state === 'pressed' ? 'data-pressed=""' : '',
        disabled ? 'data-disabled=""' : '',
        state === 'disabled' ? 'disabled' : '',
        state === 'loading' ? 'data-loading="" aria-busy="true" aria-disabled="true"' : '',
        'type="button"',
      ]
      const label = size.startsWith('icon')
        ? '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg>'
        : 'Continue'
      const spinner =
        state === 'loading' ? '<span aria-hidden="true" class="a63-Button-spinner"></span>' : ''
      return `<button ${attributes.filter(Boolean).join(' ')}><span class="a63-Button-label" data-slot="button-label">${label}</span>${spinner}</button>`
    },
    /** [selector within the case, pseudo-element] pairs to read. */
    parts: [
      ['.a63-Button', null],
      ['.a63-Button', '::before'],
      ['.a63-Button', '::after'],
      ['.a63-Button-label', null],
      ['.a63-Button-spinner', null],
      ['.a63-Button-spinner', '::before'],
      ['svg', null],
    ],
    /** The DevTools pseudo-classes a state forces on the component's root. */
    forced: {
      hover: ['hover'],
      pressed: ['hover', 'active'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * The matrix: every variant in every state, every size, the round shape, the muted tone;
     * each in every theme × mode, and the brand-coloured variants in every brand.
     */
    cases(lists) {
      const base = {
        variant: 'default',
        size: 'md',
        shape: 'default',
        tone: 'neutral',
        state: 'rest',
      }
      const states = lists.states.values
      const list = []
      for (const variant of lists.variants)
        for (const state of states) list.push({ ...base, variant, state })
      for (const size of lists.sizes)
        for (const variant of ['default', 'ghost', 'outline']) list.push({ ...base, variant, size })
      for (const variant of lists.variants) list.push({ ...base, variant, shape: 'round' })
      for (const state of states) list.push({ ...base, variant: 'ghost', tone: 'muted', state })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        for (const state of ['rest', 'hover'])
          out.push({ ...base, variant: 'primary', state, ...look })
      return out
    },
  },

  switch: {
    contract: 'packages/ui-foundation/contracts/components/switch.json',
    markup({ size, on, state, dir }) {
      const attributes = [
        'class="a63-Switch"',
        'data-slot="switch"',
        `data-size="${size}"`,
        on ? 'data-checked=""' : 'data-unchecked=""',
        state === 'disabled' ? 'data-disabled=""' : '',
        'role="switch"',
        `aria-checked="${on}"`,
        'tabindex="0"',
        dir ? `dir="${dir}"` : '',
      ]
      return `<span ${attributes.filter(Boolean).join(' ')}><span class="a63-Switch-thumb" data-slot="switch-thumb"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4"/></svg></span></span>`
    },
    parts: [
      ['.a63-Switch', null],
      ['.a63-Switch', '::after'],
      ['.a63-Switch-thumb', null],
      ['svg', null],
    ],
    forced: {
      hover: ['hover'],
      pressed: ['hover', 'active'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Every size, off and on, in every state, left to right and right to left; in every look. */
    cases(lists) {
      const list = []
      for (const size of lists.sizes)
        for (const on of [false, true])
          for (const state of ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'])
            for (const dir of [null, 'rtl']) list.push({ size, on, state, dir })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        for (const on of [false, true])
          out.push({ size: 'md', on, state: 'rest', dir: null, ...look })
      return out
    },
  },

  checkbox: {
    contract: 'packages/ui-foundation/contracts/components/checkbox.json',
    markup({ size, indicator, mark, state }) {
      const checked = mark === 'checked'
      const attributes = [
        'class="a63-Checkbox"',
        'data-slot="checkbox"',
        `data-size="${size}"`,
        `data-indicator="${indicator}"`,
        `data-${mark}=""`,
        state === 'disabled' ? 'data-disabled=""' : '',
        state === 'invalid' ? 'aria-invalid="true"' : '',
        'role="checkbox"',
        `aria-checked="${mark === 'indeterminate' ? 'mixed' : checked}"`,
        'tabindex="0"',
      ]
      const glyph =
        mark === 'unchecked' ? '' : '<svg width="24" height="24" aria-hidden="true"></svg>'
      return `<div class="a63-CheckboxGroup" data-slot="checkbox-group"><span ${attributes.filter(Boolean).join(' ')}><span class="a63-Checkbox-indicator" data-slot="checkbox-indicator" data-${mark}="">${glyph}</span></span></div>`
    },
    parts: [
      ['.a63-CheckboxGroup', null],
      ['.a63-Checkbox', null],
      ['.a63-Checkbox', '::after'],
      ['.a63-Checkbox-indicator', null],
      ['.a63-Checkbox-indicator svg', null],
    ],
    target: '.a63-Checkbox',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Every size and indicator, unchecked, checked and indeterminate, in every state; in every look. */
    cases(lists) {
      const list = []
      for (const size of lists.sizes)
        for (const indicator of lists.indicators)
          for (const mark of ['unchecked', 'checked', 'indeterminate'])
            for (const state of ['rest', 'hover', 'focus-visible', 'disabled', 'invalid'])
              list.push({ size, indicator, mark, state })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        out.push({ size: 'md', indicator: 'visible', mark: 'checked', state: 'rest', ...look })
      return out
    },
  },

  radio: {
    contract: 'packages/ui-foundation/contracts/components/radio.json',
    markup({ size, indicator, checked, state }) {
      const attributes = [
        'class="a63-Radio"',
        'data-slot="radio"',
        `data-size="${size}"`,
        `data-indicator="${indicator}"`,
        checked ? 'data-checked=""' : 'data-unchecked=""',
        state === 'disabled' ? 'data-disabled=""' : '',
        state === 'invalid' ? 'aria-invalid="true"' : '',
        'role="radio"',
        `aria-checked="${checked}"`,
        'tabindex="0"',
      ]
      const mark = checked ? 'data-checked=""' : 'data-unchecked=""'
      return `<span ${attributes.filter(Boolean).join(' ')}><span class="a63-Radio-indicator" data-slot="radio-indicator" ${mark}></span></span>`
    },
    parts: [
      ['.a63-Radio', null],
      ['.a63-Radio', '::after'],
      ['.a63-Radio-indicator', null],
      ['.a63-Radio-indicator', '::before'],
    ],
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Every size and indicator, unchecked and checked, in every state; in every look. */
    cases(lists) {
      const list = []
      for (const size of lists.sizes)
        for (const indicator of lists.indicators)
          for (const checked of [false, true])
            for (const state of ['rest', 'hover', 'focus-visible', 'disabled', 'invalid'])
              list.push({ size, indicator, checked, state })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        out.push({ size: 'md', indicator: 'visible', checked: true, state: 'rest', ...look })
      return out
    },
  },

  toggle: {
    contract: 'packages/ui-foundation/contracts/components/toggle.json',
    markup({ tone, size, on, state, group }) {
      const attributes = [
        'class="a63-Toggle"',
        'data-slot="toggle"',
        `data-tone="${tone}"`,
        `data-size="${size}"`,
        on ? 'data-pressed=""' : '',
        state === 'disabled' ? 'data-disabled="" disabled' : '',
        `aria-pressed="${on}"`,
        'type="button"',
      ]
      const toggle = `<button ${attributes.filter(Boolean).join(' ')}><span class="a63-Toggle-content" data-slot="toggle-content"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg>Bold</span></button>`
      // In a group, the toggle is the middle one of three, so the joined corners apply.
      return group
        ? `<div class="a63-ToggleGroup" data-slot="toggle-group" data-variant="${group}" data-orientation="horizontal"><button class="a63-Toggle" data-tone="${tone}" data-size="${size}" type="button"></button>${toggle}<button class="a63-Toggle" data-tone="${tone}" data-size="${size}" type="button"></button></div>`
        : toggle
    },
    parts: [
      ['.a63-Toggle[aria-pressed]', null],
      ['.a63-Toggle[aria-pressed]', '::before'],
      ['.a63-Toggle[aria-pressed] .a63-Toggle-content', null],
      ['.a63-Toggle[aria-pressed] svg', null],
    ],
    target: '.a63-Toggle[aria-pressed]',
    forced: {
      hover: ['hover'],
      pressed: ['hover', 'active'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * Every tone off and on in every state, every size at rest; standalone and in each
     * ToggleGroup variant; in every look.
     */
    cases(lists) {
      const list = []
      for (const group of [null, 'segmented', 'pills', 'ghost']) {
        for (const tone of lists.tones)
          for (const on of [false, true])
            for (const state of ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'])
              list.push({ tone, size: 'md', on, state, group })
        for (const size of lists.sizes)
          for (const on of [false, true])
            list.push({ tone: 'neutral', size, on, state: 'rest', group })
      }
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        out.push({ tone: 'accent', size: 'md', on: true, state: 'rest', group: null, ...look })
      return out
    },
  },

  slider: {
    contract: 'packages/ui-foundation/contracts/components/slider.json',
    markup({ tone, orientation, state, color }) {
      const root = [
        'class="a63-Slider"',
        'data-slot="slider"',
        `data-tone="${tone}"`,
        `data-orientation="${orientation}"`,
        state === 'disabled' ? 'data-disabled=""' : '',
        state === 'dragging' ? 'data-dragging=""' : '',
        `style="${orientation === 'vertical' ? 'height:120px' : 'width:240px'}"`,
      ]
      const thumb = [
        'class="a63-Slider-thumb"',
        'data-slot="slider-thumb"',
        state === 'dragging' ? 'data-dragging=""' : '',
      ]
      const slider = `<div ${root.filter(Boolean).join(' ')}><div class="a63-Slider-control" data-slot="slider-control"><div class="a63-Slider-track" data-slot="slider-track"><div class="a63-Slider-indicator" data-slot="slider-indicator" style="inset-inline-start:0;width:40%"></div><div ${thumb.filter(Boolean).join(' ')} style="position:absolute;inset-inline-start:40%"><input type="range" aria-label="Value" style="opacity:0;position:absolute;width:1px;height:1px"></div></div></div><output class="a63-Slider-value" data-slot="slider-value">40</output></div>`
      return color ? `<div class="a63-ColorSlider">${slider}</div>` : slider
    },
    parts: [
      ['.a63-Slider', null],
      ['.a63-Slider-control', null],
      ['.a63-Slider-track', null],
      ['.a63-Slider-indicator', null],
      ['.a63-Slider-thumb', null],
      ['.a63-Slider-thumb', '::after'],
      ['.a63-Slider-value', null],
    ],
    target: 'input',
    forced: {
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Every tone and orientation in every state, and inside the appearance colour slider; in every look. */
    cases(lists) {
      const list = []
      for (const color of [false, true])
        for (const tone of lists.tones)
          for (const orientation of lists.orientations)
            for (const state of ['rest', 'focus-visible', 'dragging', 'disabled'])
              list.push({ tone, orientation, state, color })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        out.push({
          tone: 'accent',
          orientation: 'horizontal',
          state: 'rest',
          color: false,
          ...look,
        })
      return out
    },
  },

  badge: {
    contract: 'packages/ui-foundation/contracts/components/badge.json',
    markup({ variant, size, state, dot }) {
      const tag = state === 'rest' || state === 'aria-disabled' ? 'span' : 'button'
      const attributes = [
        'class="a63-Badge"',
        'data-slot="badge"',
        `data-variant="${variant}"`,
        `data-size="${size}"`,
        state === 'disabled' ? 'disabled' : '',
        state === 'aria-disabled' ? 'aria-disabled="true"' : '',
        tag === 'button' ? 'type="button"' : '',
      ]
      const dotMark = dot
        ? `<span class="a63-Badge-dot" data-slot="badge-dot" ${dot === 'text' ? '' : `data-color="${dot}"`}></span>`
        : ''
      return `<${tag} ${attributes.filter(Boolean).join(' ')}>${dotMark}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg><span class="a63-Badge-label">Label</span></${tag}>`
    },
    parts: [
      ['.a63-Badge', null],
      ['.a63-Badge', '::after'],
      ['.a63-Badge-label', null],
      ['.a63-Badge svg', null],
      ['.a63-Badge-dot', null],
    ],
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * Every variant at rest, as a button, hovered, focused and disabled; every size at rest and
     * as a button; a dot in the text colour and in each category hue; in every look.
     */
    cases(lists) {
      const variants = [
        ...lists.solidVariants.values,
        ...lists.semanticVariants.values,
        ...lists.paletteVariants.values,
      ]
      const list = []
      for (const variant of variants)
        for (const state of [
          'rest',
          'interactive',
          'hover',
          'focus-visible',
          'disabled',
          'aria-disabled',
        ])
          list.push({ variant, size: 'md', state, dot: null })
      for (const size of lists.sizes)
        for (const state of ['rest', 'interactive'])
          list.push({ variant: 'default', size, state, dot: null })
      for (const dot of ['text', ...lists.dotColors])
        list.push({ variant: 'outline', size: 'md', state: 'rest', dot })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        for (const state of ['rest', 'interactive', 'focus-visible'])
          out.push({ variant: 'primary', size: 'md', state, dot: null, ...look })
      return out
    },
  },
  progress: {
    contract: 'packages/ui-foundation/contracts/components/progress.json',
    markup({ tone, valueTone, state }) {
      const indicator =
        state === 'indeterminate'
          ? 'data-indeterminate=""'
          : `data-${state}="" style="width:${state === 'complete' ? 100 : 42}%"`
      return `<div class="a63-Progress" data-slot="progress" data-tone="${tone}" role="progressbar"><span class="a63-Progress-label" data-slot="progress-label">Uploading</span><div class="a63-Progress-track" data-slot="progress-track"><div class="a63-Progress-indicator" data-slot="progress-indicator" ${indicator}></div></div><span class="a63-Progress-value" data-slot="progress-value" data-tone="${valueTone}">42%</span></div>`
    },
    parts: [
      ['.a63-Progress', null],
      ['.a63-Progress-label', null],
      ['.a63-Progress-track', null],
      ['.a63-Progress-indicator', null],
      ['.a63-Progress-value', null],
    ],
    forced: {},
    /**
     * Every tone and value tone in every state, and every state under reduced motion and forced
     * colours; in every look.
     */
    cases(lists) {
      const states = ['progressing', 'indeterminate', 'complete']
      const list = []
      for (const tone of lists.tones)
        for (const valueTone of lists.valueTones)
          for (const state of states) list.push({ tone, valueTone, state })
      for (const media of Object.keys(MEDIA))
        for (const tone of lists.tones)
          for (const state of states) list.push({ tone, valueTone: 'neutral', state, media })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        for (const state of states)
          out.push({ tone: 'accent', valueTone: 'neutral', state, ...look })
      return out
    },
  },
  'destination-link': {
    contract: 'packages/ui-foundation/contracts/components/destination-link.json',
    markup({ variant, tone, kind }) {
      const attributes = [
        'class="a63-DestinationLink"',
        'data-slot="destination-link"',
        `data-destination-kind="${kind}"`,
        `data-tone="${tone}"`,
        variant ? `data-variant="${variant}"` : '',
        'href="#"',
      ]
      const indicator =
        kind === 'external'
          ? '<svg data-slot="destination-indicator" data-destination-kind="external" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6"/></svg>'
          : ''
      return `<p>Read <a ${attributes.filter(Boolean).join(' ')}>the guide${indicator}</a> first.</p>`
    },
    parts: [
      ['.a63-DestinationLink', null],
      ['.a63-DestinationLink svg', null],
    ],
    target: '.a63-DestinationLink',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Every variant (and none) and tone in every state, internal and external; in every look. */
    cases(lists) {
      const list = []
      for (const variant of [null, ...lists.variants])
        for (const tone of lists.tones)
          for (const kind of lists.kinds.values)
            for (const state of ['rest', 'hover', 'focus-visible'])
              list.push({ variant, tone, kind, state })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        for (const state of ['rest', 'hover', 'focus-visible'])
          out.push({ variant: 'inline', tone: 'neutral', kind: 'internal', state, ...look })
      return out
    },
  },
  amount: {
    contract: 'packages/ui-foundation/contracts/components/amount.json',
    markup({ size, fraction, strong }) {
      const attributes = [
        'class="a63-Amount"',
        'data-slot="amount"',
        `data-size="${size}"`,
        `data-fraction="${fraction}"`,
        strong ? 'data-strong=""' : '',
      ]
      return `<span ${attributes.filter(Boolean).join(' ')}><span aria-hidden="true">$13<span class="a63-AmountFraction" data-slot="amount-fraction">.25</span></span><span class="a63-Amount-label">$13.25</span></span>`
    },
    parts: [
      ['.a63-Amount', null],
      ['.a63-AmountFraction', null],
      ['.a63-Amount-label', null],
    ],
    forced: {},
    /** Every size and fraction placement, regular and strong; in every look. */
    cases(lists) {
      const list = []
      for (const size of lists.sizes)
        for (const fraction of lists.fractions.values)
          for (const strong of [false, true]) list.push({ size, fraction, strong, state: 'rest' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  message: {
    contract: 'packages/ui-foundation/contracts/components/message.json',
    markup({ direction, position, avatar }) {
      const avatarPart = avatar
        ? '<div class="a63-Message-avatar" data-slot="message-avatar"><span style="display:block;inline-size:24px;block-size:24px"></span></div>'
        : ''
      const status =
        direction === 'outgoing'
          ? '<span class="a63-Message-status" data-slot="message-status"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-9"/></svg></span>'
          : ''
      return `<div class="a63-MessageList" data-slot="message-list"><div class="a63-MessageEvent" data-slot="message-event"><span class="a63-MessageEvent-icon"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></span>Today</div><div class="a63-Message" data-slot="message" data-direction="${direction}" data-position="${position}">${avatarPart}<div class="a63-Message-bubble" data-slot="message-bubble"><div class="a63-Message-content" data-slot="message-content">See you at nine.<span class="a63-Message-meta" data-slot="message-meta"><time>9:41</time>${status}</span></div></div></div></div>`
    },
    parts: [
      ['.a63-MessageList', null],
      ['.a63-MessageEvent', null],
      ['.a63-MessageEvent-icon svg', null],
      ['.a63-Message', null],
      ['.a63-Message-avatar', null],
      ['.a63-Message-bubble', null],
      ['.a63-Message-bubble', '::after'],
      ['.a63-Message-content', null],
      ['.a63-Message-meta', null],
      ['.a63-Message-status svg', null],
    ],
    forced: {},
    /** Every direction and position, with and without an avatar; in every look. */
    cases(lists) {
      const list = []
      for (const direction of lists.directions)
        for (const position of lists.positions)
          for (const avatar of [true, false])
            list.push({ direction, position, avatar, state: 'rest' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'chat-message': {
    contract: 'packages/ui-foundation/contracts/components/chat-message.json',
    markup({ role, appearance, avatar, failed }) {
      const avatarPart = avatar
        ? '<div class="a63-ChatMessage-avatar" data-slot="chat-message-avatar"><span style="display:block;inline-size:24px;block-size:24px"></span></div>'
        : ''
      const error = failed
        ? '<div class="a63-ChatMessage-error" data-slot="chat-message-error"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg><span>The reply stopped early.</span></div>'
        : ''
      return `<div class="a63-ChatMessageList" data-slot="chat-message-list"><div class="a63-ChatMessage" data-slot="chat-message" data-role="${role}" data-appearance="${appearance}" data-state="${failed ? 'error' : 'rest'}">${avatarPart}<div class="a63-ChatMessage-body" data-slot="chat-message-body"><div class="a63-ChatMessage-content" data-slot="chat-message-content"><p>Here is the summary you asked for.</p></div>${error}<div class="a63-ChatMessage-actions" data-slot="chat-message-actions"><span>Copy</span></div></div></div></div>`
    },
    parts: [
      ['.a63-ChatMessageList', null],
      ['.a63-ChatMessage', null],
      ['.a63-ChatMessage-avatar', null],
      ['.a63-ChatMessage-body', null],
      ['.a63-ChatMessage-content', null],
      ['.a63-ChatMessage-content > p', null],
      ['.a63-ChatMessage-error', null],
      ['.a63-ChatMessage-error > svg', null],
      ['.a63-ChatMessage-actions', null],
    ],
    forced: {},
    /** Every role and appearance, with and without an avatar and an error; in every look. */
    cases(lists) {
      const list = []
      for (const role of lists.roles)
        for (const appearance of lists.appearances)
          for (const avatar of [true, false])
            for (const failed of [false, true])
              list.push({ role, appearance, avatar, failed, state: 'rest' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'chat-suggestions': {
    contract: 'packages/ui-foundation/contracts/components/chat-suggestions.json',
    markup() {
      const pill = text =>
        `<button type="button" class="a63-Button" data-slot="chat-suggestion" data-variant="outline" data-size="sm" data-shape="round" data-tone="neutral"><span class="a63-Button-label" data-slot="button-label">${text}</span></button>`
      return `<div class="a63-ChatSuggestions" data-slot="chat-suggestions" style="inline-size:320px">${pill('Summarise this thread')}${pill('Draft a reply')}${pill('List the open questions')}</div>`
    },
    parts: [
      ['.a63-ChatSuggestions', null],
      ['.a63-Button', null],
    ],
    target: '.a63-Button',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /** Every state of the first pill, in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const state of lists.states.filter(s => s !== 'disabled')) out.push({ state, ...look })
      return out
    },
  },
  'chat-typing-indicator': {
    contract: 'packages/ui-foundation/contracts/components/chat-typing-indicator.json',
    markup() {
      const dot =
        '<span class="a63-ChatTypingIndicator-dot" data-slot="chat-typing-indicator-dot"></span>'
      return `<span class="a63-ChatTypingIndicator" data-slot="chat-typing-indicator" role="status"><span class="a63-ChatTypingIndicator-label">Assistant is typing</span>${dot}${dot}${dot}</span>`
    },
    parts: [
      ['.a63-ChatTypingIndicator', null],
      ['.a63-ChatTypingIndicator-label', null],
      ['.a63-ChatTypingIndicator-dot:nth-child(2)', null],
      ['.a63-ChatTypingIndicator-dot:nth-child(3)', null],
      ['.a63-ChatTypingIndicator-dot:nth-child(4)', null],
    ],
    forced: {},
    /** At rest in every look; under reduced motion and forced colours. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = looks.map(look => ({ state: 'rest', ...look }))
      for (const media of ['reduced-motion', 'forced-colors'])
        out.push({ state: 'rest', media, theme: 'default', mode: 'light', brand: 'blue' })
      return out
    },
  },
  'chat-steps': {
    contract: 'packages/ui-foundation/contracts/components/chat-steps.json',
    markup({ open, last }) {
      const glyph =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'
      const step = (status, description) =>
        `<li class="a63-ChatStep" data-slot="chat-step" data-status="${status}"><span aria-hidden="true" class="a63-ChatStep-icon" data-slot="chat-step-icon">${glyph}</span><span class="a63-ChatStep-body"><span class="a63-ChatStep-title"><span class="a63-ChatStep-sr-only">${status}: </span>Read the release notes</span>${description ? '<span class="a63-ChatStep-description" data-slot="chat-step-description">docs/releases.md</span>' : ''}</span></li>`
      const steps = ['complete', 'running', 'error', 'pending'].map((status, i) =>
        step(status, i % 2 === 0)
      )
      if (last) steps.reverse()
      return `<div class="a63-Collapsible a63-ChatSteps" data-slot="chat-steps" ${open ? 'data-open=""' : ''}><button type="button" class="a63-Collapsible-trigger a63-ChatSteps-trigger" data-slot="chat-steps-trigger" ${open ? 'data-panel-open="" aria-expanded="true"' : 'aria-expanded="false"'}><span aria-hidden="true" class="a63-ChatSteps-icon">${glyph}</span><span class="a63-ChatSteps-label">Searched 3 sources</span><span class="a63-Collapsible-indicator" data-slot="collapsible-indicator">${glyph}</span></button>${open ? `<div class="a63-Collapsible-panel a63-ChatSteps-content" data-slot="chat-steps-content" data-open=""><ol class="a63-ChatSteps-list">${steps.join('')}</ol></div>` : ''}</div>`
    },
    parts: [
      ['.a63-ChatSteps', null],
      ['.a63-ChatSteps-trigger', null],
      ['.a63-ChatSteps-icon', null],
      ['.a63-ChatSteps-trigger .a63-Collapsible-indicator', null],
      ['.a63-ChatSteps-list', null],
      ...['complete', 'running', 'error', 'pending'].flatMap(status => [
        [`.a63-ChatStep[data-status='${status}']`, null],
        [`.a63-ChatStep[data-status='${status}']`, '::after'],
        [`.a63-ChatStep[data-status='${status}'] .a63-ChatStep-icon`, null],
        [`.a63-ChatStep[data-status='${status}'] .a63-ChatStep-icon > svg`, null],
        [`.a63-ChatStep[data-status='${status}'] .a63-ChatStep-title`, null],
        [`.a63-ChatStep[data-status='${status}'] .a63-ChatStep-description`, null],
      ]),
      ['.a63-ChatStep-sr-only', null],
    ],
    target: '.a63-ChatSteps-trigger',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /** Closed and open, the trigger in every state, every status first and last; in every look. */
    cases() {
      const list = [
        { open: false, state: 'rest' },
        { open: true, state: 'rest' },
        { open: true, last: true, state: 'rest' },
        { open: true, state: 'hover' },
        { open: false, state: 'focus-visible' },
      ]
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      out.push({
        open: true,
        state: 'rest',
        media: 'forced-colors',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      return out
    },
  },
  'chat-conversation': {
    contract: 'packages/ui-foundation/contracts/components/chat-conversation.json',
    markup({ following }) {
      return `<div class="a63-ChatConversation" data-slot="chat-conversation" data-state="${following ? 'following' : 'scrolled-up'}" style="block-size:240px"><div class="a63-ChatConversation-viewport" data-slot="chat-conversation-viewport"><div class="a63-ChatConversation-content" data-slot="chat-conversation-content"><p>The transcript.</p></div></div><button type="button" class="a63-Button a63-ChatConversation-jump" data-slot="chat-conversation-jump" data-variant="raised" data-size="icon-sm" data-shape="round" data-tone="neutral" aria-label="Jump to latest"><span class="a63-Button-label" data-slot="button-label">↓</span></button></div>`
    },
    parts: [
      ['.a63-ChatConversation', null],
      ['.a63-ChatConversation-viewport', null],
      ['.a63-ChatConversation-content', null],
      ['.a63-ChatConversation-jump', null],
    ],
    forced: {},
    /** Following and scrolled up, in every look and under reduced motion. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const following of [true, false]) out.push({ following, state: 'rest', ...look })
      for (const following of [true, false])
        out.push({
          following,
          state: 'rest',
          media: 'reduced-motion',
          theme: 'default',
          mode: 'light',
          brand: 'blue',
        })
      return out
    },
  },
  'chat-composer': {
    contract: 'packages/ui-foundation/contracts/components/chat-composer.json',
    markup({ layout, multiline, disabled, empty, attach }) {
      const glyph =
        '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg>'
      const button = (cls, extra) =>
        `<button class="a63-Button ${cls}" data-variant="default" data-size="icon-sm" data-shape="round" data-tone="neutral" ${extra}><span class="a63-Button-label" data-slot="button-label">${glyph}</span></button>`
      const attachPart = attach
        ? `<div class="a63-InputGroup-addon a63-ChatComposer-attach" data-align="inline-start" data-slot="chat-composer-attach">${button('', 'type="button" data-variant="ghost"')}</div>`
        : ''
      const submit = button(
        'a63-ChatComposer-submit',
        `type="submit" data-slot="chat-composer-submit" ${disabled || empty ? 'disabled data-disabled=""' : ''}`
      )
      return `<form class="a63-ChatComposer" data-slot="chat-composer" data-layout="${layout}" data-status="idle" ${multiline ? 'data-multiline=""' : ''} ${disabled ? 'data-disabled=""' : ''}><div class="a63-InputGroup a63-ChatComposer-group" data-slot="input-group" data-size="md" data-variant="default" ${disabled ? 'data-disabled=""' : ''}><div class="a63-Textarea" data-slot="textarea-control" data-size="md" data-unstyled="" data-variant="default"><textarea class="a63-Textarea-field a63-ChatComposer-field" data-slot="chat-composer-field" rows="1" aria-label="Message" ${disabled ? 'disabled' : ''}>${empty ? '' : 'Hello'}</textarea></div>${attachPart}<div class="a63-InputGroup-addon a63-ChatComposer-actions" data-align="inline-end" data-slot="chat-composer-actions">${submit}</div></div><p class="a63-ChatComposer-footnote" data-slot="chat-composer-footnote">Replies can be wrong.</p></form>`
    },
    parts: [
      ['.a63-ChatComposer', null],
      ['.a63-ChatComposer-group', null],
      ['.a63-Textarea', null],
      ['.a63-ChatComposer-field', null],
      ['.a63-ChatComposer-attach', null],
      ['.a63-ChatComposer-actions', null],
      ['.a63-ChatComposer-submit', null],
      ['.a63-ChatComposer-footnote', null],
    ],
    target: '.a63-ChatComposer-field',
    forced: { 'focus-visible': ['focus', 'focus-visible'] },
    /** Each layout, inline wrapped or not, empty, disabled, focused, with and without attach; in every look. */
    cases(lists) {
      const list = []
      for (const layout of lists.layouts)
        for (const attach of [true, false]) {
          list.push({ layout, attach, state: 'rest' })
          list.push({ layout, attach, empty: true, state: 'rest' })
          list.push({ layout, attach, disabled: true, empty: true, state: 'rest' })
          list.push({ layout, attach, state: 'focus-visible' })
        }
      list.push({ layout: 'inline', multiline: true, attach: true, state: 'rest' })
      list.push({ layout: 'inline', multiline: true, attach: false, empty: true, state: 'rest' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'segmented-control': {
    contract: 'packages/ui-foundation/contracts/components/segmented-control.json',
    markup({ size, variant, tone, checked, disabled, full, phone }) {
      const icon =
        '<span class="a63-SegmentedControl-icon" data-slot="segmented-control-icon"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg></span>'
      const item = (label, on, off) =>
        `<button type="button" role="radio" class="a63-SegmentedControl-item" data-slot="segmented-control-item" ${on ? 'data-checked=""' : ''} ${off ? 'data-disabled="" disabled' : ''}><span>${variant === 'icon' ? icon : `<span class="a63-SegmentedControl-label" data-slot="segmented-control-label">${label}</span>`}</span></button>`
      const control = `<div class="a63-SegmentedControl" data-slot="segmented-control" data-size="${size}" data-variant="${variant}" data-tone="${tone}" ${full ? 'data-full=""' : ''}><div class="a63-SegmentedControl-track" data-slot="segmented-control-track" role="radiogroup"><span class="a63-SegmentedControl-indicator" data-slot="segmented-control-indicator" style="--segment-indicator-width: 40px; --segment-indicator-height: 24px; --segment-indicator-left: 3px"></span>${item('List', checked, disabled)}${item('Grid', !checked, false)}${item('Tree', false, true)}</div></div>`
      return phone ? `<div data-a63-form-factor="phone">${control}</div>` : control
    },
    parts: [
      ['.a63-SegmentedControl', null],
      ['.a63-SegmentedControl-track', null],
      ['.a63-SegmentedControl-indicator', null],
      ['.a63-SegmentedControl-item', null],
      ['.a63-SegmentedControl-item', '::after'],
      ['.a63-SegmentedControl-item > span', null],
      ['.a63-SegmentedControl-item:nth-child(3)', null],
      ['.a63-SegmentedControl-item:nth-child(4)', null],
      ['.a63-SegmentedControl-icon', null],
      ['.a63-SegmentedControl-label', null],
    ],
    target: '.a63-SegmentedControl-item',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
      pressed: ['active'],
    },
    /**
     * Every size, variant and tone with the first segment selected and not, in every state; a
     * disabled first segment; full width; in a phone layout; under forced colours and reduced
     * motion; in every look.
     */
    /**
     * In the default look: every size, variant and tone with the first segment selected and not,
     * in every state; a disabled first segment; full width; in a phone layout; under forced
     * colours and reduced motion. In every other look: each tone and size at rest, hovered,
     * focused and selected.
     */
    cases(lists) {
      const full = []
      for (const size of lists.sizes)
        for (const variant of lists.variants)
          for (const tone of lists.tones)
            for (const checked of [false, true]) {
              for (const state of ['rest', 'hover', 'focus-visible', 'pressed'])
                full.push({ size, variant, tone, checked, state })
              full.push({ size, variant, tone, checked, disabled: true, state: 'rest' })
              full.push({ size, variant, tone, checked, disabled: true, state: 'hover' })
              full.push({ size, variant, tone, checked, full: true, state: 'rest' })
              full.push({ size, variant, tone, checked, phone: true, state: 'rest' })
              full.push({ size, variant, tone, checked, state: 'rest', media: 'forced-colors' })
              full.push({ size, variant, tone, checked, state: 'hover', media: 'forced-colors' })
              full.push({ size, variant, tone, checked, state: 'pressed', media: 'reduced-motion' })
            }
      const short = []
      for (const size of lists.sizes)
        for (const tone of lists.tones)
          for (const checked of [false, true])
            for (const state of ['rest', 'hover', 'focus-visible'])
              short.push({ size, variant: 'label', tone, checked, state })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      for (const look of looks.slice(1)) for (const c of short) out.push({ ...c, ...look })
      for (const brand of BRANDS.slice(1))
        for (const mode of MODES)
          for (const checked of [false, true])
            out.push({
              size: 'md',
              variant: 'label',
              tone: 'accent',
              checked,
              state: 'focus-visible',
              theme: 'default',
              mode,
              brand,
            })
      return out
    },
  },
  textarea: {
    contract: 'packages/ui-foundation/contracts/components/textarea.json',
    markup({ variant, size, invalid, disabled, unstyled, flat }) {
      const marks = [
        `data-variant="${variant}"`,
        `data-size="${size}"`,
        invalid === 'box' ? 'data-invalid=""' : '',
        disabled ? 'data-disabled=""' : '',
        unstyled ? 'data-unstyled=""' : '',
        flat ? 'data-shadow="false"' : '',
      ]
      return `<div class="a63-Textarea" data-slot="textarea-control" ${marks.filter(Boolean).join(' ')}><textarea class="a63-Textarea-field" data-slot="textarea" aria-label="Notes" placeholder="Write a note" ${invalid === 'field' ? 'aria-invalid="true"' : ''} ${disabled ? 'disabled' : ''}></textarea></div>`
    },
    parts: [
      ['.a63-Textarea', null],
      ['.a63-Textarea-field', null],
      ['.a63-Textarea-field', '::placeholder'],
    ],
    target: '.a63-Textarea',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus-within'],
      'hover-focus': ['hover', 'focus-within'],
    },
    /**
     * In the default look: every variant and size, valid and invalid (marked on the box or by
     * aria-invalid on the field), at rest, hovered, focused, hovered while focused; disabled;
     * unstyled; without its shadow; under reduced motion. In every other look: each variant
     * valid and invalid in every state.
     */
    cases(lists) {
      const states = ['rest', 'hover', 'focus-visible', 'hover-focus']
      const full = []
      for (const variant of lists.variants.values)
        for (const size of lists.sizes) {
          for (const invalid of [null, 'box', 'field'])
            for (const state of states) full.push({ variant, size, invalid, state })
          full.push({ variant, size, disabled: true, state: 'rest' })
          full.push({ variant, size, unstyled: true, state: 'rest' })
          full.push({ variant, size, unstyled: true, disabled: true, state: 'rest' })
          full.push({ variant, size, flat: true, state: 'rest' })
        }
      full.push({ variant: 'default', size: 'md', state: 'focus-visible', media: 'reduced-motion' })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      for (const theme of THEMES)
        for (const mode of MODES) {
          if (theme === 'default' && mode === 'light') continue
          for (const variant of lists.variants.values)
            for (const invalid of [null, 'box'])
              for (const state of states)
                out.push({ variant, size: 'md', invalid, state, theme, mode, brand: 'blue' })
        }
      return out
    },
  },
  'alert-dialog': {
    contract: 'packages/ui-foundation/contracts/components/alert-dialog.json',
    markup({ variant, size, footer, motion, stick }) {
      const motionAttribute = motion ? `data-${motion}-style=""` : ''
      return `<div class="a63-AlertDialog-backdrop" data-slot="alert-dialog-backdrop" ${motionAttribute}></div><div class="a63-AlertDialog-viewport" data-slot="alert-dialog-viewport" ${stick ? 'data-stick-bottom=""' : ''}><div class="a63-AlertDialog-popup" data-slot="alert-dialog-popup" role="alertdialog" data-variant="${variant}" data-size="${size}" ${stick ? 'data-stick-bottom=""' : ''} ${motionAttribute}><div class="a63-AlertDialog-header" data-slot="alert-dialog-header"><div class="a63-AlertDialog-media" data-slot="alert-dialog-media"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4M12 17h.01"/></svg></div><h2 class="a63-AlertDialog-title" data-slot="alert-dialog-title">Delete file?</h2><p class="a63-AlertDialog-description" data-slot="alert-dialog-description">This cannot be undone.</p></div><div class="a63-AlertDialog-footer" data-slot="alert-dialog-footer" data-variant="${footer}"><button type="button" data-slot="alert-dialog-cancel">Cancel</button><button type="button" data-slot="alert-dialog-action">Delete</button></div></div></div>`
    },
    parts: [
      ['.a63-AlertDialog-backdrop', null],
      ['.a63-AlertDialog-viewport', null],
      ['.a63-AlertDialog-popup', null],
      ['.a63-AlertDialog-header', null],
      ['.a63-AlertDialog-media', null],
      ['.a63-AlertDialog-media svg', null],
      ['.a63-AlertDialog-title', null],
      ['.a63-AlertDialog-description', null],
      ['.a63-AlertDialog-footer', null],
      ['.a63-AlertDialog-footer > button', null],
    ],
    forced: {},
    /**
     * In the default look: every variant, size and footer at rest, entering and leaving, and as a
     * phone's bottom sheet and centred; under forced colours and reduced motion. In every other
     * look: every variant and footer at rest.
     */
    cases(lists) {
      const full = []
      for (const variant of lists.variants.values)
        for (const size of lists.sizes.values)
          for (const footer of lists.footerVariants) {
            for (const motion of [null, 'starting', 'ending'])
              full.push({ variant, size, footer, motion, state: 'rest' })
            for (const stick of [false, true])
              full.push({ variant, size, footer, stick, state: 'rest', media: 'phone' })
            full.push({
              variant,
              size,
              footer,
              stick: true,
              motion: 'ending',
              state: 'rest',
              media: 'phone',
            })
          }
      full.push({
        variant: 'error',
        size: 'md',
        footer: 'default',
        state: 'rest',
        media: 'forced-colors',
      })
      full.push({
        variant: 'error',
        size: 'md',
        footer: 'default',
        state: 'rest',
        media: 'reduced-motion',
      })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      for (const theme of THEMES)
        for (const mode of MODES) {
          if (theme === 'default' && mode === 'light') continue
          for (const variant of lists.variants.values)
            for (const footer of lists.footerVariants)
              out.push({ variant, size: 'md', footer, state: 'rest', theme, mode, brand: 'blue' })
        }
      return out
    },
  },
  dialog: {
    contract: 'packages/ui-foundation/contracts/components/dialog.json',
    markup({ size, footer, close, panel, motion, stick }) {
      const motionAttribute = motion ? `data-${motion}-style=""` : ''
      const closeButton = close
        ? '<button type="button" class="a63-Dialog-close-button" data-slot="dialog-close-button" aria-label="Close"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'
        : ''
      const body = panel
        ? '<div class="a63-Dialog-panel" data-slot="dialog-panel" data-scroll-fade="">Body text.</div>'
        : ''
      return `<div class="a63-Dialog-backdrop" data-slot="dialog-backdrop" ${motionAttribute}></div><div class="a63-Dialog-viewport" data-slot="dialog-viewport" data-mobile-placement="${stick ? 'bottom' : 'center'}"><div class="a63-Dialog-popup" data-slot="dialog-popup" role="dialog" data-size="${size}" ${stick ? 'data-stick-bottom=""' : ''} ${motionAttribute}>${closeButton}<div class="a63-Dialog-header" data-slot="dialog-header"><h2 class="a63-Dialog-title" data-slot="dialog-title">Rename file</h2><p class="a63-Dialog-description" data-slot="dialog-description">Choose a new name.</p></div>${body}<div class="a63-Dialog-footer" data-slot="dialog-footer" data-variant="${footer}"><button type="button">Cancel</button><button type="button">Save</button></div></div></div>`
    },
    parts: [
      ['.a63-Dialog-backdrop', null],
      ['.a63-Dialog-viewport', null],
      ['.a63-Dialog-popup', null],
      ['.a63-Dialog-close-button', null],
      ['.a63-Dialog-close-button', '::before'],
      ['.a63-Dialog-close-button svg', null],
      ['.a63-Dialog-header', null],
      ['.a63-Dialog-title', null],
      ['.a63-Dialog-description', null],
      ['.a63-Dialog-panel', null],
      ['.a63-Dialog-footer', null],
      ['.a63-Dialog-footer > button', null],
    ],
    target: '.a63-Dialog-close-button',
    forced: {
      hover: ['hover'],
      pressed: ['active'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * In the default look: every size and footer, with and without the close button and the
     * panel, the close button in every state, entering and leaving; the same as a phone's bottom
     * sheet and centred; under forced colours and reduced motion. In every other look: each size
     * and footer at rest, and the close button's states.
     */
    cases(lists) {
      const full = []
      for (const size of lists.sizes.values)
        for (const footer of lists.footerVariants)
          for (const close of [false, true])
            for (const panel of [false, true]) {
              full.push({ size, footer, close, panel, state: 'rest' })
              for (const motion of ['starting', 'ending'])
                full.push({ size, footer, close, panel, motion, state: 'rest' })
              if (close)
                for (const state of ['hover', 'pressed', 'focus-visible'])
                  full.push({ size, footer, close, panel, state })
              for (const stick of [false, true])
                full.push({ size, footer, close, panel, stick, state: 'rest', media: 'phone' })
              full.push({
                size,
                footer,
                close,
                panel,
                stick: true,
                motion: 'starting',
                state: 'rest',
                media: 'phone',
              })
            }
      full.push({
        size: 'md',
        footer: 'default',
        close: true,
        panel: true,
        state: 'rest',
        media: 'forced-colors',
      })
      full.push({
        size: 'md',
        footer: 'default',
        close: true,
        panel: true,
        state: 'hover',
        media: 'reduced-motion',
      })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      for (const theme of THEMES)
        for (const mode of MODES) {
          if (theme === 'default' && mode === 'light') continue
          for (const size of lists.sizes.values)
            for (const footer of lists.footerVariants)
              out.push({
                size,
                footer,
                close: true,
                panel: true,
                state: 'rest',
                theme,
                mode,
                brand: 'blue',
              })
          for (const state of ['hover', 'pressed', 'focus-visible'])
            out.push({
              size: 'md',
              footer: 'default',
              close: true,
              panel: false,
              state,
              theme,
              mode,
              brand: 'blue',
            })
        }
      return out
    },
  },
  calendar: {
    contract: 'packages/ui-foundation/contracts/components/calendar.json',
    markup({ marks, on, navDisabled }) {
      const t = part => (part === on ? 'data-compare-target=""' : '')
      const chevron =
        '<svg class="a63-Calendar-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 4l-4 4 4 4"/></svg>'
      const classes = ['a63-Calendar-day']
      for (const mark of marks) {
        if (mark === 'today') classes.push('a63-Calendar-today')
        if (mark === 'outside') classes.push('a63-Calendar-outside')
        if (mark.startsWith('range-')) classes.push(mark)
      }
      const attrs = [
        marks.includes('selected') ? 'data-selected="true"' : '',
        marks.includes('disabled') ? 'data-disabled="true"' : '',
      ].join(' ')
      return `<div class="a63-Calendar" data-slot="calendar"><div class="a63-Calendar-months"><nav class="a63-Calendar-nav"><button type="button" class="a63-Calendar-nav-button" aria-label="Previous" ${navDisabled ? 'disabled' : ''} ${t('nav')}>${chevron}</button><button type="button" class="a63-Calendar-nav-button" aria-label="Next">${chevron}</button></nav><div class="a63-Calendar-month"><div class="a63-Calendar-month-caption"><span class="a63-Calendar-caption-label">December 2026</span><span class="a63-Calendar-dropdowns"><span class="a63-Calendar-dropdown-root"><select class="a63-Calendar-dropdown" aria-label="Month" ${t('dropdown')}><option>December</option></select><span>Dec</span>${chevron}</span></span></div><table class="a63-Calendar-month-grid"><thead><tr><th class="a63-Calendar-weekday">Fr</th><th class="a63-Calendar-week-number">49</th></tr></thead><tbody><tr><td class="${classes.join(' ')}" ${attrs}><button type="button" class="a63-Calendar-day-button" ${t('day')}>11</button></td></tr></tbody></table></div></div></div>`
    },
    parts: [
      ['.a63-Calendar', null],
      ['.a63-Calendar-months', null],
      ['.a63-Calendar-month-caption', null],
      ['.a63-Calendar-caption-label', null],
      ['.a63-Calendar-nav', null],
      ['.a63-Calendar-nav-button', null],
      ['.a63-Calendar-chevron', null],
      ['.a63-Calendar-dropdowns', null],
      ['.a63-Calendar-dropdown-root', null],
      ['.a63-Calendar-dropdown', null],
      ['.a63-Calendar-weekday', null],
      ['.a63-Calendar-week-number', null],
      ['.a63-Calendar-day', null],
      ['.a63-Calendar-day-button', null],
      ['.a63-Calendar-day-button', '::after'],
    ],
    target: '[data-compare-target]',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * In the default look: a date in every set of modifiers rdp combines, at rest, hovered and
     * focused; the nav buttons enabled and disabled, hovered and focused; the dropdown focused.
     * In every other look: the same dates at rest and hovered, and the nav and dropdown focused.
     */
    cases() {
      const sets = [
        [],
        ['today'],
        ['selected'],
        ['today', 'selected'],
        ['outside'],
        ['outside', 'selected'],
        ['disabled'],
        ['today', 'disabled'],
        ['outside', 'disabled'],
        ['selected', 'range-start'],
        ['selected', 'range-start', 'range-end'],
        ['selected', 'range-middle'],
        ['today', 'selected', 'range-middle'],
        ['selected', 'range-end'],
        ['today', 'selected', 'range-end'],
      ]
      const full = []
      for (const marks of sets)
        for (const state of ['rest', 'hover', 'focus-visible'])
          full.push({ marks, on: 'day', state })
      for (const navDisabled of [false, true])
        for (const state of ['rest', 'hover', 'focus-visible'])
          full.push({ marks: [], on: 'nav', navDisabled, state })
      full.push({ marks: [], on: 'dropdown', state: 'focus-visible' })
      full.push({
        marks: ['today', 'selected'],
        on: 'day',
        state: 'hover',
        media: 'reduced-motion',
      })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      for (const theme of THEMES)
        for (const mode of MODES) {
          if (theme === 'default' && mode === 'light') continue
          for (const marks of sets)
            for (const state of ['rest', 'hover'])
              out.push({ marks, on: 'day', state, theme, mode, brand: 'blue' })
          out.push({ marks: [], on: 'nav', state: 'focus-visible', theme, mode, brand: 'blue' })
          out.push({
            marks: [],
            on: 'dropdown',
            state: 'focus-visible',
            theme,
            mode,
            brand: 'blue',
          })
        }
      return out
    },
  },
  card: {
    contract: 'packages/ui-foundation/contracts/components/card.json',
    markup({
      variant,
      padding,
      header,
      content,
      footer,
      labelTone,
      titleSize,
      clamp,
      linked,
      wide,
      cursor,
      pressed,
    }) {
      const svg =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'
      const sm = wide ? ` data-padding-sm="${wide}"` : ''
      const card = `<div class="a63-Card" data-slot="card" data-variant="${variant}" data-padding="${padding}" ${linked ? '' : 'tabindex="0" data-compare-target=""'} ${cursor ? 'data-cursor-active=""' : ''} ${pressed ? 'data-pressed=""' : ''}><div class="a63-Card-header" data-slot="card-header" data-padding="${header}"><span class="a63-Card-label" data-slot="card-label" data-tone="${labelTone}">Case study</span><div class="a63-Card-action" data-slot="card-action">${svg}</div></div><div class="a63-Card-media" data-slot="card-media" data-hover-scale="" style="aspect-ratio: 16 / 9"><div class="a63-Card-media-overlay" data-slot="card-media-overlay"><div class="a63-Card-media-overlay-image" data-slot="card-media-overlay-image"></div><div class="a63-Card-media-overlay-scrim" data-slot="card-media-overlay-scrim"></div><div class="a63-Card-media-overlay-top-end" data-slot="card-media-overlay-top-end">${svg}</div><div class="a63-Card-media-overlay-bottom" data-slot="card-media-overlay-bottom">Bottom</div></div></div><div class="a63-Card-content" data-slot="card-content" data-padding="${content}"${sm}><h3 class="a63-Card-title" data-slot="card-title" data-size="${titleSize}" ${clamp ? `data-line-clamp="${clamp}"` : ''}>Spatial audio for a small room</h3><p class="a63-Card-description" data-slot="card-description" ${clamp ? `data-line-clamp="${clamp}"` : ''}>A study of sound in space.</p><div class="a63-Card-tags" data-slot="card-tags"><span>Audio</span></div></div><div class="a63-Card-footer" data-slot="card-footer" data-padding="${footer}"${sm}>Footer</div><span class="a63-Card-cursor-label" data-slot="card-cursor-label">${svg}Open</span></div>`
      const box = wide ? 'inline-size: 30rem' : 'inline-size: 18rem'
      return `<div style="${box}">${linked ? `<a class="a63-CardLink" data-slot="card-link" href="#" data-compare-target="">${card}</a>` : card}</div>`
    },
    parts: [
      ['.a63-CardLink', null],
      ['.a63-Card', null],
      ['.a63-Card', '::before'],
      ['.a63-Card-header', null],
      ['.a63-Card-label', null],
      ['.a63-Card-action', null],
      ['.a63-Card-media', null],
      ['.a63-Card-media-overlay', null],
      ['.a63-Card-media-overlay-image', null],
      ['.a63-Card-media-overlay-scrim', null],
      ['.a63-Card-media-overlay-top-end', null],
      ['.a63-Card-media-overlay-bottom', null],
      ['.a63-Card-content', null],
      ['.a63-Card-title', null],
      ['.a63-Card-description', null],
      ['.a63-Card-tags', null],
      ['.a63-Card-footer', null],
      ['.a63-Card-cursor-label', null],
      ['.a63-Card-cursor-label svg', null],
    ],
    target: '[data-compare-target]',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
      pressed: ['active'],
    },
    /**
     * In the default look: every variant and padding at rest, hovered, focused and pressed, inside
     * a link and not; the pointer label; every header, content and footer padding, narrow and wide
     * (its sm step); each label tone, title size and line clamp; under reduced motion. In every
     * other look: each variant in every state.
     */
    cases(lists) {
      const base = {
        variant: 'default',
        padding: 'md',
        header: 'md',
        content: 'md',
        footer: 'md',
        labelTone: 'neutral',
        titleSize: 'md',
        state: 'rest',
      }
      const states = ['rest', 'hover', 'focus-visible', 'pressed']
      const full = []
      for (const variant of lists.variants) {
        for (const padding of lists.paddings)
          for (const state of states) full.push({ ...base, variant, padding, state })
        for (const state of states) full.push({ ...base, variant, linked: true, state })
        full.push({ ...base, variant, cursor: true, state: 'hover' })
        full.push({ ...base, variant, pressed: true })
      }
      for (const header of lists.paddings) full.push({ ...base, header })
      for (const step of lists.contentPaddings) {
        full.push({ ...base, content: step, footer: step })
        full.push({ ...base, wide: step })
        full.push({ ...base, content: step, footer: step, wide: step === 'none' ? 'lg' : 'none' })
      }
      for (const labelTone of lists.labelTones)
        for (const titleSize of lists.titleSizes) full.push({ ...base, labelTone, titleSize })
      for (const clamp of lists.lineClamps) full.push({ ...base, clamp })
      full.push({ ...base, variant: 'interactive', state: 'hover', media: 'reduced-motion' })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      for (const theme of THEMES)
        for (const mode of MODES) {
          if (theme === 'default' && mode === 'light') continue
          for (const variant of lists.variants)
            for (const state of states)
              out.push({ ...base, variant, state, theme, mode, brand: 'blue' })
        }
      return out
    },
  },
  input: {
    contract: 'packages/ui-foundation/contracts/components/input.json',
    markup({ variant, size, invalid, disabled, group, flat, context }) {
      const marks = [
        `data-variant="${variant}"`,
        `data-size="${size}"`,
        invalid === 'box' ? 'data-invalid=""' : '',
        disabled ? 'data-disabled=""' : '',
        flat ? 'data-shadow="false"' : '',
      ]
        .filter(Boolean)
        .join(' ')
      const field = `<input class="a63-Input-field" data-slot="input" aria-label="Site" placeholder="Search" ${invalid === 'field' ? 'aria-invalid="true"' : ''} ${disabled ? 'disabled' : ''} />`
      const svg =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'
      const box = group
        ? `<div class="a63-InputGroup${context === 'composer' ? ' a63-ChatComposer-group' : ''}" data-slot="input-group" role="group" ${marks}><div class="a63-InputGroup-addon${context === 'composer' ? ' a63-ChatComposer-attach' : ''}" data-slot="input-group-addon" data-align="inline-start">${svg}</div><span class="a63-InputGroup-text">https://</span><div class="a63-Input" data-slot="input-control" data-unstyled="">${field}</div></div>`
        : `<div class="a63-Input${context === 'sidebar' ? ' a63-Sidebar-input' : ''}" data-slot="input-control" ${marks}>${field}</div>`
      if (context === 'sidebar') return `<div data-slot="sidebar">${box}</div>`
      if (context === 'composer')
        return `<div class="a63-ChatComposer" data-layout="inline">${box}</div>`
      return box
    },
    parts: [
      ['.a63-Input, .a63-InputGroup', null],
      ['.a63-Input:not([data-unstyled])', '::before'],
      ['.a63-Input-field', null],
      ['.a63-Input-field', '::placeholder'],
      ['.a63-InputGroup-addon', null],
      ['.a63-InputGroup-addon svg', null],
      ['.a63-InputGroup-text', null],
    ],
    target: '.a63-Input-field',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * In the default look: every variant and size of an Input and an InputGroup, valid and invalid
     * (on the box or by aria-invalid on the field), at rest, hovered and focused; disabled;
     * without its shadow; a field (SidebarInput) in a sidebar; a group in ChatComposer; under reduced
     * motion. In every other look: each variant valid and invalid in every state.
     */
    cases(lists) {
      const states = ['rest', 'hover', 'focus-visible']
      const full = []
      for (const group of [false, true])
        for (const variant of lists.variants.values)
          for (const size of lists.sizes) {
            for (const invalid of [null, 'box', 'field'])
              for (const state of states) full.push({ variant, size, invalid, group, state })
            full.push({ variant, size, group, disabled: true, state: 'rest' })
            full.push({ variant, size, group, flat: true, state: 'rest' })
          }
      for (const group of [false, true])
        for (const variant of ['default', 'filled'])
          full.push({ variant, size: 'md', group, context: 'sidebar', state: 'rest' })
      for (const state of states)
        full.push({ variant: 'default', size: 'md', group: true, context: 'composer', state })
      full.push({ variant: 'default', size: 'md', state: 'focus-visible', media: 'reduced-motion' })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      for (const theme of THEMES)
        for (const mode of MODES) {
          if (theme === 'default' && mode === 'light') continue
          for (const variant of lists.variants.values)
            for (const invalid of [null, 'box'])
              for (const state of states)
                out.push({
                  variant,
                  size: 'md',
                  invalid,
                  group: true,
                  state,
                  theme,
                  mode,
                  brand: 'blue',
                })
        }
      return out
    },
  },
  autocomplete: {
    contract: 'packages/ui-foundation/contracts/components/autocomplete.json',
    markup({ size, state, invalid, disabled, caller, variant }) {
      const c = caller ? ' caller-part' : ''
      const sheet = caller
        ? '<style>@layer components{.caller-part{color:red;background-color:teal;font-size:20px;border-color:lime;border-radius:0;opacity:0.5}}</style>'
        : ''
      const svg = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"></svg>'
      const t = el =>
        (state === 'adornment-hover' ? el === 'trigger' : state !== 'rest' && el === 'input')
          ? ' data-compare-target=""'
          : ''
      const button = slot =>
        `<button type="button" class="a63-Button${c}" data-button="" data-shape="default" data-size="icon-xs" data-slot="button" data-tone="neutral" data-variant="ghost" data-input-group-button="" data-trigger-slot="autocomplete-${slot}" aria-label="${slot}"${disabled ? ' disabled' : ''}${t(slot)}><span class="a63-Button-label" data-slot="button-label">${svg}</span></button>`
      const marks = `${invalid ? ' data-invalid=""' : ''}${disabled ? ' data-disabled=""' : ''}`
      return `${sheet}<div style="width:320px"><div class="a63-InputGroup a63-Autocomplete-input-group${c}" role="group" data-slot="autocomplete-input-group" data-size="${size}" data-variant="${variant ?? 'default'}"${marks}><div class="a63-InputGroup-addon${c}" data-align="inline-start" data-slot="autocomplete-start-addon" aria-hidden="true">${svg}</div><input class="a63-Input-field${c}" data-slot="autocomplete-input" aria-label="Fruit" placeholder="Search"${invalid ? ' aria-invalid="true" data-invalid=""' : ''}${disabled ? ' disabled' : ''}${t('input')} />${button('clear')}${button('trigger')}</div><div class="a63-Autocomplete-empty${c}" data-slot="autocomplete-empty">No results</div><div class="a63-Autocomplete-status${c}" data-slot="autocomplete-status">3 results</div></div>`
    },
    parts: [
      ['.a63-Autocomplete-input-group', null],
      ['.a63-Autocomplete-input-group', '::before'],
      ['[data-slot="autocomplete-input"]', null],
      ['[data-slot="autocomplete-input"]', '::placeholder'],
      ['[data-slot="autocomplete-start-addon"]', null],
      ['[data-trigger-slot="autocomplete-clear"]', null],
      ['[data-trigger-slot="autocomplete-trigger"]', null],
      ['[data-trigger-slot="autocomplete-trigger"]', '::before'],
      ['.a63-Autocomplete-empty', null],
      ['.a63-Autocomplete-status', null],
    ],
    target: '[data-compare-target]',
    forced: {
      hover: ['hover'],
      'adornment-hover': ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Every size, valid, invalid and disabled; at rest, the field and a button under the pointer, and the field focused; with and without a caller's own classes on the parts; in every look. */
    cases(lists) {
      const values = list => (Array.isArray(list) ? list : list.values)
      const list = []
      for (const size of values(lists.sizes))
        for (const mark of ['valid', 'invalid', 'disabled'])
          for (const state of ['rest', 'hover', 'adornment-hover', 'focus-visible'])
            for (const caller of [false, true])
              list.push({
                size,
                state,
                invalid: mark === 'invalid',
                disabled: mark === 'disabled',
                caller,
              })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  combobox: {
    contract: 'packages/ui-foundation/contracts/components/combobox.json',
    markup({ size, invalid, disabled, clear }) {
      const marks = [
        `data-size="${size}"`,
        invalid ? 'data-invalid=""' : '',
        disabled ? 'data-disabled=""' : '',
      ]
        .filter(Boolean)
        .join(' ')
      const svg = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"></svg>'
      const chip = `<span class="a63-Badge a63-Combobox-chip" data-slot="combobox-chip" data-variant="muted" tabindex="-1">Apple<button type="button" class="a63-Combobox-chip-remove" data-slot="combobox-chip-remove" aria-label="Remove Apple" tabindex="-1">${svg}</button></span>`
      const button = slot =>
        `<button type="button" class="a63-Button" data-button="" data-shape="default" data-size="icon-xs" data-slot="button" data-tone="neutral" data-variant="ghost" data-input-group-button="" data-trigger-slot="combobox-${slot}" aria-label="${slot}"><span class="a63-Button-label" data-slot="button-label">${svg}</span></button>`
      const end = `${clear ? button('clear') : ''}${button('trigger')}`
      return `<div class="a63-InputGroup a63-Combobox-chips" role="group" data-slot="combobox-chips" data-variant="default" ${marks}><div class="a63-Combobox-chips-list">${chip}<input class="a63-Combobox-chips-input" data-slot="combobox-input" aria-label="Fruits" placeholder="Add" ${disabled ? 'disabled' : ''} /></div>${end}</div>`
    },
    parts: [
      ['.a63-Combobox-chips', null],
      ['.a63-Combobox-chips-input', null],
      ['.a63-Combobox-chips-input', '::placeholder'],
      ['.a63-Combobox-chip', null],
      ['.a63-Combobox-chip-remove', null],
      ['.a63-Combobox-chip-remove', '::before'],
      ['.a63-Combobox-chip-remove svg', null],
      ['[data-trigger-slot="combobox-trigger"]', null],
      ['[data-trigger-slot="combobox-clear"]', null],
    ],
    target: '.a63-Combobox-chips-input',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * In the default look: the chips frame at every size, valid and invalid, with and without the
     * clear button, at rest, hovered and focused, and disabled. In every other look: md, valid and
     * invalid, in every state.
     */
    cases(lists) {
      const states = ['rest', 'hover', 'focus-visible']
      const full = []
      for (const size of lists.sizes) {
        for (const invalid of [false, true])
          for (const clear of [false, true])
            for (const state of states) full.push({ size, invalid, clear, state })
        full.push({ size, disabled: true, state: 'rest' })
      }
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      for (const theme of THEMES)
        for (const mode of MODES) {
          if (theme === 'default' && mode === 'light') continue
          for (const invalid of [false, true])
            for (const state of states)
              out.push({ size: 'md', invalid, state, theme, mode, brand: 'blue' })
        }
      return out
    },
  },

  item: {
    contract: 'packages/ui-foundation/contracts/components/item.json',
    markup({
      variant,
      size,
      tone,
      mark,
      lockup,
      aspect,
      hue,
      groupVariant,
      surface,
      stretched,
      context,
      disabled,
    }) {
      const svg =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'
      const mediaPart =
        lockup === 'image'
          ? `<div class="a63-ItemMedia" data-slot="item-media" data-variant="image" data-aspect="${aspect}"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" /></div>`
          : `<div class="a63-ItemMedia" data-slot="item-media" data-variant="${lockup}" data-aspect="square" ${hue ? `data-hue="${hue}"` : ''}>${svg}</div>`
      const marks = [
        `data-variant="${variant}"`,
        `data-size="${size}"`,
        `data-tone="${tone}"`,
        mark === 'selected' ? 'data-selected=""' : '',
        mark === 'current' ? 'aria-current="page"' : '',
        disabled ? 'data-disabled="" aria-disabled="true"' : '',
      ]
        .filter(Boolean)
        .join(' ')
      const title = stretched
        ? '<a class="a63-ItemTitle" data-slot="item-title" href="#" data-compare-target="">Notifications</a>'
        : '<div class="a63-ItemTitle" data-slot="item-title">Notifications</div>'
      const row = (target, label) =>
        `<${stretched ? 'div' : 'button type="button"'} class="a63-Item" data-slot="item" ${marks} ${target && !stretched ? 'data-compare-target=""' : ''}><div class="a63-ItemHeader" data-slot="item-header">Header</div>${mediaPart}<div class="a63-ItemContent" data-slot="item-content">${target ? title : `<div class="a63-ItemTitle" data-slot="item-title">${label}</div>`}<span class="a63-ItemMeta" data-slot="item-meta">3</span><p class="a63-ItemDescription" data-slot="item-description">Alerts and sounds. <a href="#">Settings</a></p></div><div class="a63-ItemActions" data-slot="item-actions">${svg}</div><div class="a63-ItemFooter" data-slot="item-footer">Footer</div></${stretched ? 'div' : 'button'}>`
      const group = `<div class="a63-ItemGroupLabel" data-slot="item-group-label">Account</div><div class="a63-ItemGroup" data-slot="item-group" data-variant="${groupVariant}" data-surface="${surface}" role="list">${row(true)}${groupVariant === 'inset' ? '' : '<div class="a63-ItemSeparator" data-slot="item-separator" role="separator"></div>'}${row(false, 'Sounds')}</div><p class="a63-ItemGroupDescription" data-slot="item-group-description">Shown to you only.</p>`
      if (context === 'sidebar') return `<div data-slot="sidebar">${group}</div>`
      if (context === 'menu') return `<div data-slot="dropdown-menu-content">${group}</div>`
      return group
    },
    parts: [
      ['.a63-ItemGroupLabel', null],
      ['.a63-ItemGroup', null],
      ['.a63-ItemGroupDescription', null],
      ['.a63-ItemSeparator', null],
      ['.a63-Item', null],
      ['.a63-Item + .a63-Item, .a63-ItemSeparator + .a63-Item', null],
      ['.a63-Item + .a63-Item, .a63-ItemSeparator + .a63-Item', '::before'],
      ['.a63-ItemHeader', null],
      ['.a63-ItemMedia', null],
      ['.a63-ItemMedia svg, .a63-ItemMedia img', null],
      ['.a63-ItemContent', null],
      ['.a63-ItemTitle', null],
      ['.a63-ItemTitle', '::after'],
      ['.a63-ItemMeta', null],
      ['.a63-ItemDescription', null],
      ['.a63-ItemDescription a', null],
      ['.a63-ItemActions', null],
      ['.a63-ItemActions svg', null],
      ['.a63-ItemFooter', null],
    ],
    target: '[data-compare-target]',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * In the default look: every variant, size and tone, at rest, hovered, focused, selected and
     * current; disabled; every media variant (each image aspect, an icon tile in two hues); every
     * group variant and surface; a stretched title link; in a sidebar and a menu; under forced
     * colours. In every other look: each variant and tone in every state, and an inset group.
     */
    cases(lists) {
      const base = {
        variant: 'default',
        size: 'md',
        tone: 'neutral',
        mark: null,
        lockup: 'icon',
        aspect: 'square',
        hue: null,
        groupVariant: 'default',
        surface: 'card',
        state: 'rest',
      }
      const states = [
        { state: 'rest' },
        { state: 'hover' },
        { state: 'focus-visible' },
        { mark: 'selected' },
        { mark: 'current' },
        { mark: 'selected', state: 'hover' },
      ]
      const full = []
      for (const variant of lists.variants)
        for (const size of lists.sizes.values)
          for (const tone of lists.tones) {
            for (const s of states) full.push({ ...base, variant, size, tone, ...s })
            full.push({ ...base, variant, size, tone, disabled: true, state: 'hover' })
          }
      for (const size of lists.sizes.values) {
        for (const aspect of lists.mediaAspects)
          full.push({ ...base, size, lockup: 'image', aspect })
        full.push({ ...base, size, lockup: 'default' })
        for (const hue of ['red', 'neutral']) full.push({ ...base, size, hue })
        for (const groupVariant of lists.groupVariants)
          for (const surface of lists.groupSurfaces)
            for (const state of ['rest', 'hover', 'focus-visible'])
              full.push({ ...base, size, groupVariant, surface, state })
        for (const state of ['rest', 'hover', 'focus-visible'])
          full.push({ ...base, size, stretched: true, state })
        full.push({ ...base, size, stretched: true, mark: 'selected', state: 'hover' })
        full.push({ ...base, size, stretched: true, groupVariant: 'inset', state: 'focus-visible' })
        for (const tone of ['neutral', 'accent'])
          for (const mark of ['selected', 'current'])
            full.push({ ...base, size, tone, mark, context: 'sidebar' })
        full.push({ ...base, size, context: 'menu' })
      }
      for (const groupVariant of lists.groupVariants)
        full.push({ ...base, groupVariant, mark: 'selected', media: 'forced-colors' })
      full.push({ ...base, state: 'hover', media: 'reduced-motion' })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      for (const theme of THEMES)
        for (const mode of MODES) {
          if (theme === 'default' && mode === 'light') continue
          for (const variant of lists.variants)
            for (const tone of lists.tones)
              for (const s of states)
                out.push({ ...base, variant, tone, ...s, theme, mode, brand: 'blue' })
          for (const surface of lists.groupSurfaces)
            out.push({
              ...base,
              groupVariant: 'inset',
              surface,
              state: 'hover',
              theme,
              mode,
              brand: 'blue',
            })
          out.push({ ...base, hue: 'red', theme, mode, brand: 'blue' })
        }
      return out
    },
  },
  avatar: {
    contract: 'packages/ui-foundation/contracts/components/avatar.json',
    markup({ size, shape, ring, hue, image, groupSize }) {
      const glyph =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>'
      const attrs = [
        'class="a63-Avatar"',
        'data-slot="avatar"',
        `data-size="${size}"`,
        `data-shape="${shape}"`,
        ring ? `data-ring="${ring}"` : '',
        hue ? `data-hue="${hue}"` : '',
      ]
        .filter(Boolean)
        .join(' ')
      const face = image
        ? '<img class="a63-Avatar-image" data-slot="avatar-image" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">'
        : '<span class="a63-Avatar-fallback" data-slot="avatar-fallback">YZ</span>'
      const badge = `<span class="a63-Avatar-badge" data-slot="avatar-badge">${glyph}<span class="a63-Avatar-sr-only">Online</span></span>`
      const icon = `<span ${attrs}><span class="a63-Avatar-fallback" data-slot="avatar-fallback">${glyph}</span></span>`
      const sized = groupSize ? ` data-size="${groupSize}"` : ''
      return `<div><span ${attrs} data-compare-target="">${face}${badge}</span>${icon}<div class="a63-Avatar-group" data-slot="avatar-group"><span class="a63-Avatar" data-slot="avatar"${sized}><span class="a63-Avatar-fallback" data-slot="avatar-fallback">AB</span></span><div class="a63-Avatar-group-count" data-slot="avatar-group-count">+3</div><div class="a63-Avatar-group-count" data-slot="avatar-group-count">${glyph}</div></div></div>`
    },
    parts: [
      ['[data-compare-target]', null],
      ['[data-compare-target]', '::before'],
      ['[data-compare-target]', '::after'],
      ['[data-compare-target] .a63-Avatar-fallback', null],
      ['[data-compare-target] .a63-Avatar-image', null],
      ['[data-compare-target] .a63-Avatar-badge', null],
      ['[data-compare-target] .a63-Avatar-badge svg', null],
      ['[data-compare-target] + .a63-Avatar .a63-Avatar-fallback svg', null],
      ['.a63-Avatar-group > .a63-Avatar', null],
      ['.a63-Avatar-group-count', null],
      ['.a63-Avatar-group-count:last-child svg', null],
    ],
    target: '[data-compare-target]',
    forced: {},
    /** Every size and shape, every ring and hue, a picture, and a group beside each size; in every look; under forced colours. */
    cases(lists) {
      const list = []
      for (const size of lists.sizes.values)
        for (const shape of lists.shapes) {
          list.push({ size, shape, state: 'rest' })
          list.push({ size, shape, image: true, state: 'rest' })
          list.push({ size, shape, groupSize: size, state: 'rest' })
          for (const ring of lists.rings) list.push({ size, shape, ring, state: 'rest' })
        }
      for (const hue of lists.hues) list.push({ size: 'md', shape: 'circle', hue, state: 'rest' })
      list.push({ size: 'xs', shape: 'square', hue: 'blue', ring: 'unseen', state: 'rest' })
      const out = []
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      out.push({
        size: 'md',
        shape: 'circle',
        ring: 'seen',
        state: 'rest',
        media: 'forced-colors',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      return out
    },
  },
  carousel: {
    contract: 'packages/ui-foundation/contracts/components/carousel.json',
    markup({ shape, tone, orientation, on, state, current, cursor }) {
      const target = 'data-compare-target=""'
      const nav = direction =>
        `<button type="button" class="a63-Carousel-nav" data-slot="carousel-${direction === 'prev' ? 'previous' : 'next'}" data-direction="${direction}" data-orientation="${orientation}" ${on === direction ? target : ''} ${on === direction && state === 'disabled' ? 'disabled' : ''}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 4 6 8l4 4"/></svg><span class="a63-Carousel-sr-only">Slide</span></button>`
      const dot = index =>
        `<button type="button" class="a63-Carousel-dot" aria-label="Slide ${index + 1}" ${index === 1 && current ? 'aria-current="true"' : ''} ${index === 1 && on === 'dot' ? target : ''}></button>`
      const item = `<div class="a63-Carousel-item" data-slot="carousel-item" data-orientation="${orientation}" role="group">Slide</div>`
      return `<div class="a63-Carousel${cursor ? ' a63-Carousel--cursor-indicator a63-Carousel--cursor-hidden' : ''}" data-slot="carousel" data-orientation="${orientation}" role="region"><div class="a63-Carousel-viewport" data-slot="carousel-content"><div class="a63-Carousel-track" data-orientation="${orientation}">${item}${item}</div></div>${nav('prev')}${nav('next')}${cursor ? '<div class="a63-Carousel-cursor" data-side="next"><svg class="a63-Carousel-cursor-icon" viewBox="0 0 16 16" aria-hidden="true"></svg></div>' : ''}<div class="a63-Carousel-dots" data-slot="carousel-dots" data-orientation="${orientation}" data-shape="${shape}" data-tone="${tone}">${dot(0)}${dot(1)}${dot(2)}</div></div>`
    },
    parts: [
      ['.a63-Carousel', null],
      ['.a63-Carousel-track', null],
      ['.a63-Carousel-item', null],
      ['.a63-Carousel-nav[data-direction="prev"]', null],
      ['.a63-Carousel-nav[data-direction="next"]', null],
      ['.a63-Carousel-cursor', null],
      ['.a63-Carousel-cursor-icon', null],
      ['.a63-Carousel-dots', null],
      ['.a63-Carousel-dot:nth-child(2)', null],
      ['.a63-Carousel-dot:nth-child(2)', '::before'],
      ['.a63-Carousel-dot:nth-child(1)', '::before'],
    ],
    target: '[data-compare-target]',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /**
     * Each button in every state and each dot shape, tone and orientation with its middle dot
     * current or not, at rest and focused; the pointer label; under reduced motion and forced
     * colours; in every look.
     */
    cases(lists) {
      const list = []
      for (const orientation of lists.orientations) {
        for (const on of ['prev', 'next'])
          for (const state of ['rest', 'hover', 'focus-visible', 'disabled'])
            list.push({ shape: 'dot', tone: 'neutral', orientation, on, state, current: true })
        for (const shape of lists.dotShapes.values)
          for (const tone of lists.dotTones.values)
            for (const current of [false, true])
              for (const state of ['rest', 'focus-visible'])
                list.push({ shape, tone, orientation, on: 'dot', state, current })
      }
      list.push({
        shape: 'dot',
        tone: 'neutral',
        orientation: 'horizontal',
        on: 'dot',
        state: 'rest',
        current: true,
        cursor: true,
      })
      const out = []
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      const plain = { theme: 'default', mode: 'light', brand: 'blue' }
      for (const media of ['reduced-motion', 'forced-colors'])
        out.push({
          shape: 'pill',
          tone: 'accent',
          orientation: 'horizontal',
          on: 'prev',
          state: 'hover',
          current: true,
          media,
          ...plain,
        })
      return out
    },
  },
  accordion: {
    contract: 'packages/ui-foundation/contracts/components/accordion.json',
    markup({ icon, open, disabled }) {
      const glyph =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
      const indicator =
        icon === 'chevron'
          ? `<span class="a63-Accordion-indicator" data-slot="accordion-indicator"><span class="a63-Accordion-indicator-chevron">${glyph}</span></span>`
          : `<span class="a63-Accordion-indicator" data-slot="accordion-indicator"><span class="a63-Accordion-indicator-plus">${glyph}</span><span class="a63-Accordion-indicator-minus">${glyph}</span></span>`
      const item = (label, on, off) =>
        `<div class="a63-Accordion-item" data-slot="accordion-item" ${on ? 'data-open=""' : ''}><h3 class="a63-Accordion-header"><button type="button" class="a63-Accordion-trigger" data-slot="accordion-trigger" data-icon="${icon}" ${on ? 'data-panel-open=""' : ''} ${off ? 'data-disabled="" disabled' : ''}>${label}${indicator}</button></h3>${on ? `<div class="a63-Accordion-panel" data-slot="accordion-content" data-open="" style="--accordion-panel-height: 40px"><div class="a63-Accordion-content-inner" data-slot="accordion-content-inner">Body text.</div></div>` : ''}</div>`
      return `<div class="a63-Accordion" data-slot="accordion">${item('Shipping', open, disabled)}${item('Returns', !open, false)}${item('Warranty', false, false)}</div>`
    },
    parts: [
      ['.a63-Accordion', null],
      ['.a63-Accordion-item', null],
      ['.a63-Accordion-item:last-child', null],
      ['.a63-Accordion-trigger', null],
      ['.a63-Accordion-indicator', null],
      ['.a63-Accordion-indicator svg', null],
      ['.a63-Accordion-indicator > span', null],
      ['.a63-Accordion-panel', null],
      ['.a63-Accordion-content-inner', null],
    ],
    target: '.a63-Accordion-trigger',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /** Each indicator with the first section open and closed, in every state; disabled; under forced colours and reduced motion; in every look. */
    cases(lists) {
      const list = []
      for (const icon of lists.iconVariants)
        for (const open of [false, true]) {
          for (const state of ['rest', 'hover', 'focus-visible']) list.push({ icon, open, state })
          list.push({ icon, open, disabled: true, state: 'rest' })
        }
      const out = []
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      out.push({
        icon: 'chevron',
        open: true,
        state: 'rest',
        media: 'forced-colors',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      out.push({
        icon: 'chevron',
        open: true,
        state: 'hover',
        media: 'reduced-motion',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      return out
    },
  },
  alert: {
    contract: 'packages/ui-foundation/contracts/components/alert.json',
    markup({ variant, icon, action }) {
      const svg =
        '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg>'
      const lead =
        icon === 'slot'
          ? `<div class="a63-Alert-icon" data-slot="alert-icon">${svg}</div>`
          : icon === 'svg'
            ? svg
            : ''
      const end = action
        ? `<div class="a63-Alert-action" data-slot="alert-action"><button class="a63-Button" data-slot="button" data-variant="${action}" data-size="sm" data-shape="default" data-tone="default" type="button">Retry</button></div>`
        : ''
      return `<div class="a63-Alert" data-slot="alert" data-variant="${variant}" role="status">${lead}<div class="a63-Alert-title" data-slot="alert-title">Saved</div><div class="a63-Alert-description" data-slot="alert-description">Your changes are live.</div>${end}</div>`
    },
    parts: [
      ['.a63-Alert', null],
      ['.a63-Alert-icon', null],
      ['.a63-Alert > svg', null],
      ['.a63-Alert-title', null],
      ['.a63-Alert-description', null],
      ['.a63-Alert-action', null],
      ['.a63-Alert-action .a63-Button', null],
    ],
    target: '.a63-Alert-action .a63-Button',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /** Every variant with the icon slot, a bare svg and none, with a ghost or link action hovered and focused; in every look. */
    cases(lists) {
      const list = []
      for (const variant of lists.variants) {
        for (const icon of ['slot', 'svg', null])
          list.push({ variant, icon, action: null, state: 'rest' })
        for (const action of ['ghost', 'link'])
          for (const state of ['rest', 'hover', 'focus-visible'])
            list.push({ variant, icon: 'slot', action, state })
      }
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  field: {
    contract: 'packages/ui-foundation/contracts/components/field.json',
    markup({ legendVariant, orientation, invalid, disabled, choice }) {
      const flags = `${invalid ? 'data-invalid="true"' : ''} ${disabled ? 'data-disabled="true"' : ''}`
      const field = `<div class="a63-Field" data-slot="field" role="group" data-orientation="${orientation}" ${flags}><label class="a63-FieldLabel" data-slot="field-label" for="f1">Email</label><input id="f1" style="inline-size:10rem" /><p class="a63-FieldDescription" data-slot="field-description">We never share it. <a href="#">Why?</a></p><div class="a63-FieldError" data-slot="field-error" role="alert">Enter an email.</div></div>`
      const content = `<div class="a63-Field" data-slot="field" data-orientation="horizontal" ${flags}><span role="checkbox" aria-checked="false" style="display:inline-block;inline-size:1rem;block-size:1rem"></span><div class="a63-FieldContent" data-slot="field-content"><div class="a63-FieldTitle" data-slot="field-title">Updates</div><p class="a63-FieldDescription" data-slot="field-description">Weekly.</p></div></div>`
      const card = choice
        ? `<label class="a63-FieldLabel" data-slot="field-label"><div class="a63-Field" data-slot="field" data-orientation="horizontal"><span role="radio" data-checked="" aria-checked="true"></span><div class="a63-FieldContent" data-slot="field-content"><div class="a63-FieldTitle" data-slot="field-title">Pro</div></div></div></label>`
        : ''
      return `<fieldset class="a63-FieldSet" data-slot="field-set"><legend class="a63-FieldLegend" data-slot="field-legend" data-variant="${legendVariant}">Profile</legend><p class="a63-FieldDescription" data-slot="field-description">Shown publicly.</p><div class="a63-FieldGroup" data-slot="field-group">${field}<div class="a63-FieldSeparator" data-slot="field-separator"><div class="a63-FieldSeparator-line"></div><span class="a63-FieldSeparator-content">Or</span></div>${content}${card}</div></fieldset>`
    },
    parts: [
      ['.a63-FieldSet', null],
      ['.a63-FieldLegend', null],
      ['.a63-FieldSet > .a63-FieldDescription', null],
      ['.a63-FieldGroup', null],
      ['.a63-Field', null],
      ['.a63-Field .a63-FieldLabel', null],
      ['.a63-Field > .a63-FieldDescription', null],
      ['.a63-FieldDescription a', null],
      ['.a63-FieldError', null],
      ['.a63-FieldSeparator', null],
      ['.a63-FieldSeparator-content', null],
      ['.a63-FieldContent', null],
      ['.a63-FieldTitle', null],
      ['.a63-FieldContent > .a63-FieldDescription', null],
      ['.a63-FieldGroup > .a63-FieldLabel', null],
      ['.a63-FieldGroup > .a63-FieldLabel .a63-FieldTitle', null],
    ],
    target: '.a63-FieldDescription a',
    forced: { hover: ['hover'] },
    /** Every legend variant and orientation, valid, invalid and disabled, with a choice card; in every look. */
    cases(lists) {
      const list = []
      for (const legendVariant of lists.legendVariants)
        for (const orientation of lists.orientations)
          for (const [invalid, disabled] of [
            [false, false],
            [true, false],
            [false, true],
          ])
            list.push({
              legendVariant,
              orientation,
              invalid,
              disabled,
              choice: true,
              state: 'rest',
            })
      list.push({ legendVariant: 'legend', orientation: 'vertical', choice: true, state: 'hover' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  tabs: {
    contract: 'packages/ui-foundation/contracts/components/tabs.json',
    markup({ variant, size, tabSize, orientation, active, disabled }) {
      const icon =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'
      const tab = (label, on, off, own) =>
        `<button type="button" role="tab" class="a63-Tabs-tab" data-slot="tabs-tab" data-size="${own ?? size}" data-orientation="${orientation}" ${on ? 'data-active="" aria-selected="true"' : ''} ${off ? 'data-disabled="" disabled' : ''}>${icon}${label}</button>`
      return `<div class="a63-Tabs" data-slot="tabs" data-orientation="${orientation}"><div class="a63-Tabs-list" data-slot="tabs-list" role="tablist" data-size="${size}" data-variant="${variant}" data-orientation="${orientation}" style="--active-tab-width: 60px; --active-tab-height: 24px; --active-tab-left: 2px; --active-tab-top: 2px">${tab('Account', active, disabled, tabSize)}${tab('Billing', !active, false)}${tab('Team', false, true)}<span class="a63-Tabs-indicator" data-slot="tab-indicator"></span></div><div class="a63-Tabs-panel" data-slot="tabs-content" role="tabpanel" tabindex="0" data-animated="">Panel</div></div>`
    },
    parts: [
      ['.a63-Tabs', null],
      ['.a63-Tabs-list', null],
      ['.a63-Tabs-tab', null],
      ['.a63-Tabs-tab', '::after'],
      ['.a63-Tabs-tab svg', null],
      ['.a63-Tabs-tab:nth-child(2)', null],
      ['.a63-Tabs-tab:nth-child(3)', null],
      ['.a63-Tabs-indicator', null],
      ['.a63-Tabs-panel', null],
    ],
    target: '.a63-Tabs-tab',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /**
     * In the default look: every variant, size and orientation with the first tab selected and
     * not, in every state; a disabled first tab; a first tab with a size of its own; under forced
     * colours and reduced motion. In every other look: each variant at rest, hovered, focused and
     * selected.
     */
    cases(lists) {
      const full = []
      for (const variant of lists.variants)
        for (const size of lists.sizes.values)
          for (const orientation of lists.orientations)
            for (const active of [false, true]) {
              for (const state of ['rest', 'hover', 'focus-visible'])
                full.push({ variant, size, orientation, active, state })
              full.push({ variant, size, orientation, active, disabled: true, state: 'hover' })
              full.push({
                variant,
                size,
                orientation,
                active,
                state: 'rest',
                media: 'forced-colors',
              })
              full.push({
                variant,
                size,
                orientation,
                active,
                state: 'hover',
                media: 'reduced-motion',
              })
            }
      for (const variant of lists.variants)
        for (const size of lists.sizes.values)
          for (const tabSize of lists.sizes.values)
            if (tabSize !== size)
              full.push({
                variant,
                size,
                tabSize,
                orientation: 'horizontal',
                active: true,
                state: 'rest',
              })
      const short = []
      for (const variant of lists.variants)
        for (const active of [false, true])
          for (const state of ['rest', 'hover', 'focus-visible'])
            short.push({ variant, size: 'md', orientation: 'horizontal', active, state })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      for (const look of looks.slice(1)) for (const c of short) out.push({ ...c, ...look })
      return out
    },
  },
  'dropdown-menu': {
    contract: 'packages/ui-foundation/contracts/components/dropdown-menu.json',
    markup({ tone, lit, open }) {
      const icon =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
      const on = name => (lit === name ? 'data-highlighted=""' : '')
      const item = (name, extra, body) =>
        `<div role="menuitem" class="a63-Menu-item${name === 'check' ? ' a63-Menu-item--indicator' : ''}${name === 'sub' ? ' a63-Menu-sub-trigger' : ''}" data-slot="dropdown-menu-item" data-row="${name}" ${on(name)} ${extra}>${body}</div>`
      const rows = [
        `<div class="a63-Menu-label" data-slot="dropdown-menu-label">Edit</div>`,
        item(
          'plain',
          'data-variant="default" data-compare-target=""',
          `${icon}Copy<span class="a63-Menu-shortcut" data-slot="dropdown-menu-shortcut">⌘C</span>`
        ),
        item(
          'danger',
          'data-variant="destructive"',
          `${icon}Delete<span class="a63-Menu-shortcut" data-slot="dropdown-menu-shortcut">⌫</span>`
        ),
        item('off', 'data-variant="default" data-disabled=""', `${icon}Paste`),
        `<div class="a63-Menu-separator" data-slot="dropdown-menu-separator" role="separator"></div>`,
        `<div class="a63-Menu-label" data-slot="dropdown-menu-label" data-inset="">View</div>`,
        item(
          'check',
          'data-checked=""',
          `<span class="a63-Menu-item-indicator" data-slot="dropdown-menu-item-indicator">${icon}</span>Grid`
        ),
        item('inset', 'data-variant="default" data-inset=""', 'Zoom'),
        item(
          'sub',
          open ? 'data-popup-open=""' : '',
          `Share<span class="a63-Menu-sub-icon" aria-hidden="true">${icon}</span>`
        ),
      ]
      return `<div class="a63-Menu-positioner" data-slot="dropdown-menu-positioner"><div class="a63-Menu-popup" role="menu" data-slot="dropdown-menu-content" ${tone === 'accent' ? 'data-tone="accent"' : ''} style="--available-width: 400px; --available-height: 600px">${rows.join('')}</div></div>`
    },
    parts: [
      ['.a63-Menu-positioner', null],
      ['.a63-Menu-popup', null],
      ['.a63-Menu-label', null],
      ['.a63-Menu-label[data-inset]', null],
      ['.a63-Menu-separator', null],
      ...['plain', 'danger', 'off', 'check', 'inset', 'sub'].flatMap(row => [
        [`[data-row="${row}"]`, null],
        [`[data-row="${row}"] svg`, null],
        [`[data-row="${row}"] .a63-Menu-shortcut`, null],
      ]),
      ['.a63-Menu-item-indicator', null],
      ['.a63-Menu-sub-icon', null],
    ],
    target: '[data-compare-target]',
    forced: { 'focus-visible': ['focus', 'focus-visible'] },
    /**
     * In every look: each tone at rest, with each row highlighted in turn, the submenu open, and
     * the first row focused by the keys; in the default look also under forced colours and
     * reduced motion.
     */
    cases() {
      const short = []
      for (const tone of ['neutral', 'accent']) {
        for (const lit of [null, 'plain', 'danger', 'check', 'inset', 'sub'])
          short.push({ tone, lit, open: false, state: 'rest' })
        short.push({ tone, lit: null, open: true, state: 'rest' })
        short.push({ tone, lit: 'plain', open: false, state: 'focus-visible' })
      }
      const out = short.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      out.push({
        tone: 'neutral',
        lit: 'plain',
        open: true,
        state: 'rest',
        media: 'forced-colors',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      out.push({
        tone: 'accent',
        lit: 'danger',
        open: true,
        state: 'rest',
        media: 'forced-colors',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      out.push({
        tone: 'neutral',
        lit: null,
        open: false,
        state: 'rest',
        media: 'reduced-motion',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      for (const look of looks.slice(1)) for (const c of short) out.push({ ...c, ...look })
      return out
    },
  },
  select: {
    contract: 'packages/ui-foundation/contracts/components/select.json',
    markup({ size, placeholder, invalid, disabled, tone, highlighted, itemDisabled }) {
      const chevron =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
      const check =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
      const trigger = `<button type="button" class="a63-Select-trigger" data-slot="select-trigger" data-size="${size}" ${invalid ? 'data-invalid=""' : ''} ${disabled ? 'data-disabled="" disabled' : ''}><span class="a63-Select-value" data-slot="select-value" ${placeholder ? 'data-placeholder=""' : ''}>${placeholder ? 'Pick a fruit' : 'Apple'}</span><span class="a63-Select-icon" data-slot="select-icon">${chevron}</span></button>`
      const item = (label, selected, on, off) =>
        `<div role="option" class="a63-Menu-item a63-Select-item" data-slot="select-item" ${on ? 'data-highlighted=""' : ''} ${off ? 'data-disabled=""' : ''}>${selected ? `<span class="a63-Select-item-indicator" data-slot="select-item-indicator">${check}</span>` : ''}<span class="a63-Select-item-text" data-slot="select-item-text">${label}</span></div>`
      const popup = `<div class="a63-Select-positioner" data-slot="select-positioner"><div class="a63-Select-popup" data-slot="select-popup"><div class="a63-Select-surface a63-Menu-popup" data-slot="select-surface" data-tone="${tone}" style="--anchor-width: 160px; --available-width: 400px; --available-height: 300px"><div class="a63-Select-list" data-slot="select-list" role="listbox">${item('Apple', true, highlighted, itemDisabled)}${item('Banana', false, false, false)}</div></div></div></div>`
      return `${trigger}${popup}`
    },
    parts: [
      ['.a63-Select-trigger', null],
      ['.a63-Select-trigger', '::before'],
      ['.a63-Select-value', null],
      ['.a63-Select-icon', null],
      ['.a63-Select-icon svg', null],
      ['.a63-Select-surface', null],
      ['.a63-Select-list', null],
      ['.a63-Select-item', null],
      ['.a63-Select-item-indicator', null],
      ['.a63-Select-item-indicator svg', null],
      ['.a63-Select-item-text', null],
      ['.a63-Select-item:nth-child(2)', null],
    ],
    target: '.a63-Select-trigger',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /**
     * In the default look: every size with a value and a placeholder, valid, invalid and
     * disabled, in every state; the first option highlighted or disabled, in each menu tone;
     * under forced colours and reduced motion. In every other look: each size at rest, hovered
     * and focused, valid and invalid, with a highlighted option.
     */
    cases(lists) {
      const full = []
      for (const size of lists.sizes)
        for (const placeholder of [false, true])
          for (const [invalid, disabled] of [
            [false, false],
            [true, false],
            [false, true],
          ])
            for (const state of ['rest', 'hover', 'focus-visible'])
              full.push({ size, placeholder, invalid, disabled, tone: 'neutral', state })
      for (const size of lists.sizes)
        for (const tone of ['neutral', 'accent'])
          for (const [highlighted, itemDisabled] of [
            [true, false],
            [false, true],
          ])
            full.push({ size, tone, highlighted, itemDisabled, state: 'rest' })
      full.push({ size: 'md', tone: 'neutral', state: 'rest', media: 'forced-colors' })
      full.push({ size: 'md', tone: 'neutral', state: 'hover', media: 'reduced-motion' })
      const short = []
      for (const size of lists.sizes)
        for (const invalid of [false, true])
          for (const state of ['rest', 'hover', 'focus-visible'])
            short.push({ size, invalid, tone: 'neutral', highlighted: true, state })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      for (const look of looks.slice(1)) for (const c of short) out.push({ ...c, ...look })
      return out
    },
  },
  'page-title': {
    contract: 'packages/ui-foundation/contracts/components/page-title.json',
    markup({ display, collapsed, first, back }) {
      const backLink = back
        ? `<a class="a63-PageTitle-back" data-slot="page-title-back" href="#"><svg class="a63-PageTitle-back-icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="a63-PageTitle-back-label">Settings</span></a>`
        : ''
      const barTitle = `<span class="a63-PageTitle-bar-title" data-slot="page-title-bar-title" ${display === 'large' ? 'aria-hidden="true"' : ''}>Wi-Fi</span>`
      const large =
        display === 'large'
          ? '<div class="a63-PageTitle-large" data-slot="page-title-large"><h1 class="a63-PageTitle-heading" data-slot="page-title-heading">Wi-Fi</h1><p class="a63-PageTitle-meta" data-slot="page-title-meta">3 networks</p></div>'
          : ''
      const title = `<header class="a63-PageTitle" data-slot="page-title" data-display="${display}" ${collapsed ? 'data-collapsed=""' : ''}><div class="a63-PageTitle-bar" data-slot="page-title-bar"><div class="a63-PageTitle-leading" data-slot="page-title-leading">${backLink}</div>${barTitle}<div class="a63-PageTitle-trailing" data-slot="page-title-trailing"></div></div>${large}</header>`
      return first ? title : `<p>Before</p>${title}`
    },
    parts: [
      ['.a63-PageTitle-bar', null],
      ['.a63-PageTitle-leading', null],
      ['.a63-PageTitle-bar-title', null],
      ['.a63-PageTitle-trailing', null],
      ['.a63-PageTitle-large', null],
      ['.a63-PageTitle-heading', null],
      ['.a63-PageTitle-meta', null],
      ['.a63-PageTitle-back', null],
      ['.a63-PageTitle-back-icon', null],
    ],
    target: '.a63-PageTitle-back',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * Every display at rest and collapsed, first in its page and not; the back link at rest,
     * hovered and focused; under reduced motion; in every look.
     */
    cases(lists) {
      const list = []
      for (const display of lists.displays)
        for (const collapsed of [false, true])
          for (const first of [true, false])
            for (const state of ['rest', 'hover', 'focus-visible'])
              list.push({ display, collapsed, first, back: true, state })
      for (const display of lists.displays)
        for (const collapsed of [false, true])
          list.push({
            display,
            collapsed,
            first: true,
            back: true,
            state: 'rest',
            media: 'reduced-motion',
          })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'load-more-trigger': {
    contract: 'packages/ui-foundation/contracts/components/load-more-trigger.json',
    markup({ variant, row }) {
      const tones = { rest: 'neutral', loading: 'info', failed: 'error', exhausted: 'success' }
      if (row === 'hidden')
        return `<div class="a63-LoadMoreTrigger" data-state="hidden" data-slot="load-more-trigger" data-variant="${variant}" role="status"></div>`
      if (row === 'custom')
        return `<div class="a63-LoadMoreTrigger" data-state="custom" data-slot="load-more-trigger" data-variant="${variant}"><span>Custom</span></div>`
      const icon =
        '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg>'
      const lead =
        row === 'loading'
          ? `<span aria-hidden="true" class="a63-LoadMoreTrigger-spinner" data-slot="load-more-trigger-spinner">${icon}</span>`
          : row === 'failed' || row === 'exhausted'
            ? `<svg class="a63-LoadMoreTrigger-icon" data-slot="load-more-trigger-icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg>`
            : ''
      const retry =
        row === 'failed'
          ? '<button class="a63-LoadMoreTrigger-action" data-slot="load-more-trigger-action" type="button">Retry</button>'
          : ''
      return `<div class="a63-LoadMoreTrigger" data-has-message="" data-state="${row}" data-slot="load-more-trigger" data-tone="${tones[row]}" data-variant="${variant}" role="status"><div class="a63-LoadMoreTrigger-message" data-slot="load-more-trigger-message" data-variant="${variant}">${lead}<span>Message</span>${retry}</div></div>`
    },
    parts: [
      ['.a63-LoadMoreTrigger', null],
      ['.a63-LoadMoreTrigger-message', null],
      ['.a63-LoadMoreTrigger-spinner', null],
      ['.a63-LoadMoreTrigger-icon', null],
      ['.a63-LoadMoreTrigger-action', null],
      ['.a63-LoadMoreTrigger-action', '::before'],
    ],
    target: '.a63-LoadMoreTrigger-action',
    forced: { 'focus-visible': ['focus', 'focus-visible'] },
    /** Every variant in every row state, the retry focused; under reduced motion; in every look. */
    cases(lists) {
      const list = []
      for (const variant of lists.variants) {
        for (const row of lists.states.values) list.push({ variant, row, state: 'rest' })
        list.push({ variant, row: 'failed', state: 'focus-visible' })
        list.push({ variant, row: 'loading', state: 'rest', media: 'reduced-motion' })
      }
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'tab-bar': {
    contract: 'packages/ui-foundation/contracts/components/tab-bar.json',
    markup({ tone, current, badge }) {
      const icon =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'
      const badgeMark = badge
        ? `<span class="a63-TabBar-badge" data-slot="tab-bar-badge" ${badge === 'dot' ? 'data-kind="dot"' : 'data-kind="count"'} aria-hidden="true">${badge === 'dot' ? '' : '3'}</span>`
        : ''
      const item = (label, isCurrent, mark) =>
        `<li><a class="a63-TabBar-item" data-slot="tab-bar-item" href="#" ${isCurrent ? 'aria-current="page"' : ''}><span class="a63-TabBar-icon" data-slot="tab-bar-icon">${icon}${mark}</span><span class="a63-TabBar-label" data-slot="tab-bar-label">${label}</span></a></li>`
      return `<nav class="a63-TabBar" data-slot="tab-bar" data-tone="${tone}"><ul class="a63-TabBar-list" data-slot="tab-bar-list">${item('Home', current, badgeMark)}${item('Search', !current, '')}</ul></nav>`
    },
    parts: [
      ['.a63-TabBar', null],
      ['.a63-TabBar-list', null],
      ['.a63-TabBar-item', null],
      ['.a63-TabBar-icon', null],
      ['.a63-TabBar-badge', null],
      ['.a63-TabBar-label', null],
    ],
    target: '.a63-TabBar-item',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * Every tone with the first destination current and not, in every state, with a count, a
     * dot and no badge; under forced colours; in every look.
     */
    cases(lists) {
      const list = []
      for (const tone of lists.tones)
        for (const current of [false, true]) {
          for (const state of ['rest', 'hover', 'focus-visible'])
            list.push({ tone, current, badge: 'count', state })
          list.push({ tone, current, badge: 'dot', state: 'rest' })
          list.push({ tone, current, badge: null, state: 'rest' })
          list.push({ tone, current, badge: 'count', state: 'rest', media: 'forced-colors' })
        }
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        out.push({ tone: 'accent', current: true, badge: 'count', state: 'rest', ...look })
      return out
    },
  },
  steps: {
    contract: 'packages/ui-foundation/contracts/components/steps.json',
    markup({ variant, tone }) {
      const states = ['done', 'done', 'current', 'todo']
      const items = states
        .map((state, index) => {
          const mark =
            variant === 'labelled'
              ? `<span aria-hidden="true" class="a63-Steps-marker" data-slot="steps-marker">${state === 'done' ? '<svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 7l3 3 7-7"/></svg>' : index + 1}</span><span class="a63-Steps-label" data-slot="steps-label">Step ${index + 1}</span>`
              : '<span aria-hidden="true" class="a63-Steps-segment" data-slot="steps-segment"></span><span class="a63-Steps-sr-only">Step</span>'
          return `<li class="a63-Steps-item" data-slot="steps-item" data-state="${state}" ${state === 'current' ? 'aria-current="step"' : ''}>${mark}</li>`
        })
        .join('')
      return `<ol class="a63-Steps" data-slot="steps" data-tone="${tone}" data-variant="${variant}" aria-label="Step 3 of 4" style="width:320px">${items}</ol>`
    },
    parts: [
      ['.a63-Steps', null],
      ...[1, 2, 3, 4].flatMap(n => [
        [`.a63-Steps-item:nth-child(${n})`, null],
        [`.a63-Steps-item:nth-child(${n})`, '::before'],
        [`.a63-Steps-item:nth-child(${n}) .a63-Steps-segment`, null],
        [`.a63-Steps-item:nth-child(${n}) .a63-Steps-marker`, null],
        [`.a63-Steps-item:nth-child(${n}) .a63-Steps-label`, null],
      ]),
    ],
    forced: {},
    /** Every variant and tone (each list a done, a current and a to-do step); under forced colours; in every look. */
    cases(lists) {
      const list = []
      for (const variant of lists.variants)
        for (const tone of lists.tones) {
          list.push({ variant, tone, state: 'rest' })
          list.push({ variant, tone, state: 'rest', media: 'forced-colors' })
        }
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const brandLooks = BRANDS.slice(1).flatMap(brand =>
        MODES.map(mode => ({ theme: 'default', mode, brand }))
      )
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const look of brandLooks)
        for (const variant of lists.variants)
          out.push({ variant, tone: 'accent', state: 'rest', ...look })
      return out
    },
  },
  empty: {
    contract: 'packages/ui-foundation/contracts/components/empty.json',
    markup({ mediaVariant, error }) {
      const icon =
        '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>'
      const detail = error
        ? `<div class="a63-Empty-errorDetail" data-slot="empty-error-detail" data-state="${error}"><button class="a63-Button a63-Empty-errorToggle" data-slot="empty-error-toggle" data-variant="ghost" data-tone="muted" data-size="xs" data-shape="default" type="button" aria-expanded="${error === 'expanded'}">Details</button>${error === 'expanded' ? '<div class="a63-Empty-errorBox" data-slot="empty-error-box"><pre class="a63-Empty-errorText" data-slot="empty-error-text">TypeError: failed to fetch</pre><div class="a63-Empty-errorCopy" data-slot="empty-error-copy"></div></div>' : ''}</div>`
        : ''
      return `<div class="a63-Empty" data-slot="empty"><div class="a63-Empty-header" data-slot="empty-header"><div class="a63-Empty-media" data-slot="empty-icon" data-variant="${mediaVariant}">${icon}</div><div class="a63-Empty-title" data-slot="empty-title">No projects</div><p class="a63-Empty-description" data-slot="empty-description">Create one, or read <a href="#">the guide</a>.</p></div><div class="a63-Empty-content" data-slot="empty-content"><button type="button">Create</button></div>${detail}</div>`
    },
    parts: [
      ['.a63-Empty', null],
      ['.a63-Empty-header', null],
      ['.a63-Empty-media', null],
      ['.a63-Empty-media svg', null],
      ['.a63-Empty-title', null],
      ['.a63-Empty-description', null],
      ['.a63-Empty-description a', null],
      ['.a63-Empty-content', null],
      ['.a63-Empty-errorDetail', null],
      ['.a63-Empty-errorToggle', null],
      ['.a63-Empty-errorBox', null],
      ['.a63-Empty-errorText', null],
      ['.a63-Empty-errorCopy', null],
    ],
    target: '.a63-Empty-description a',
    forced: { hover: ['hover'] },
    /** Every media variant, empty and with an error folded and open; the description link hovered; in every look. */
    cases(lists) {
      const list = []
      for (const mediaVariant of lists.mediaVariants)
        for (const error of [null, 'collapsed', 'expanded'])
          list.push({ mediaVariant, error, state: 'rest' })
      list.push({ mediaVariant: 'icon', error: null, state: 'hover' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  label: {
    contract: 'packages/ui-foundation/contracts/components/label.json',
    markup({ context }) {
      const control =
        context === 'disabled-input'
          ? '<input disabled>'
          : context === 'disabled-data'
            ? '<span data-disabled=""></span>'
            : '<input>'
      const label =
        '<label class="a63-Label" data-slot="label" for="x">Email <svg width="12" height="12" aria-hidden="true"></svg></label>'
      if (context === 'peer') return `<div><input class="peer" disabled>${label}</div>`
      if (context === 'group-disabled') return `<div data-disabled="">${label}${control}</div>`
      if (context === 'invalid')
        return `<div data-invalid="" style="color:red">${label}${control}</div>`
      return `<div>${label}${control}</div>`
    },
    parts: [['.a63-Label', null]],
    forced: {},
    /** Beside a usable control, a disabled one (native or data-disabled), after a disabled peer, in a disabled group and in an invalid field; in every look. */
    cases() {
      const contexts = [
        'rest',
        'disabled-input',
        'disabled-data',
        'peer',
        'group-disabled',
        'invalid',
      ]
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const context of contexts) out.push({ context, state: 'rest', ...look })
      return out
    },
  },

  command: {
    contract: 'packages/ui-foundation/contracts/components/command.json',
    markup({ item, motion, empty }) {
      const motionAttribute = motion ? `data-${motion}-style=""` : ''
      const row =
        item === 'highlighted'
          ? 'data-highlighted=""'
          : item === 'disabled'
            ? 'data-disabled=""'
            : ''
      const results = empty
        ? ''
        : `<div role="group" class="a63-Command-group" data-slot="command-group"><div class="a63-Command-group-label" data-slot="command-group-label">Pages</div><div class="a63-Command-item" data-slot="command-item" ${row}><svg width="16" height="16" aria-hidden="true"></svg>Home<span class="a63-Command-shortcut" data-slot="command-shortcut">G H</span></div></div><div class="a63-Command-separator" data-slot="command-separator"></div><div role="group" class="a63-Command-group" data-slot="command-group"><div class="a63-Command-item" data-slot="command-item">Work</div></div>`
      return `<div class="a63-Command-backdrop" data-slot="command-dialog-backdrop" ${motionAttribute}></div><div class="a63-Command-viewport" data-slot="command-dialog-viewport"><div class="a63-Command-popup" data-slot="command-dialog-popup" role="dialog" ${motionAttribute}><div class="a63-Command-input-wrapper" data-slot="command-input-wrapper"><span aria-hidden="true" class="a63-Command-input-icon"><svg width="18" height="18" aria-hidden="true"></svg></span><input class="a63-Command-input" data-slot="command-input" aria-label="Search" placeholder="Search"><span class="a63-Command-input-end" data-slot="command-input-end">esc</span></div><div class="a63-Command-panel a63-ScrollArea" data-slot="command-panel"><div class="a63-Command-list" data-slot="command-list">${results}</div><div class="a63-Command-empty" data-slot="command-empty">${empty ? 'No results.' : ''}</div></div><div class="a63-Command-footer" data-slot="command-footer">Enter to open</div></div></div>`
    },
    parts: [
      ['.a63-Command-backdrop', null],
      ['.a63-Command-viewport', null],
      ['.a63-Command-popup', null],
      ['.a63-Command-input-wrapper', null],
      ['.a63-Command-input-wrapper', '::before'],
      ['.a63-Command-input-icon', null],
      ['.a63-Command-input-icon svg', null],
      ['.a63-Command-input-end', null],
      ['.a63-Command-input', null],
      ['.a63-Command-input', '::placeholder'],
      ['.a63-Command-panel', null],
      ['.a63-Command-list', null],
      ['.a63-Command-empty', null],
      ['.a63-Command-group-label', null],
      ['.a63-Command-item', null],
      ['.a63-Command-shortcut', null],
      ['.a63-Command-separator', null],
      ['.a63-Command-footer', null],
    ],
    target: '.a63-Command-input',
    forced: {
      'focus-visible': ['focus', 'focus-visible'],
    },
    /**
     * In every look: at rest, the row highlighted and disabled, the field focused, nothing found,
     * entering and leaving; in the default look, under forced colours and reduced motion.
     */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) {
        out.push({ item: 'rest', state: 'rest', ...look })
        out.push({ item: 'highlighted', state: 'rest', ...look })
        out.push({ item: 'disabled', state: 'rest', ...look })
        out.push({ item: 'rest', state: 'focus-visible', ...look })
        out.push({ item: 'rest', empty: true, state: 'rest', ...look })
        for (const motion of ['starting', 'ending'])
          out.push({ item: 'rest', motion, state: 'rest', ...look })
      }
      for (const media of ['reduced-motion', 'forced-colors'])
        for (const item of ['rest', 'highlighted'])
          out.push({ item, media, state: 'rest', theme: 'default', mode: 'light', brand: 'blue' })
      out.push({
        item: 'rest',
        media: 'forced-colors',
        state: 'focus-visible',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      return out
    },
  },

  kbd: {
    contract: 'packages/ui-foundation/contracts/components/kbd.json',
    markup({ size, tooltip }) {
      const cap = `<div class="a63-KbdGroup" data-slot="kbd-group"><kbd class="a63-Kbd" data-slot="kbd" data-size="${size}"><svg width="12" height="12" aria-hidden="true"></svg>K</kbd></div>`
      return tooltip ? `<div data-slot="tooltip-popup">${cap}</div>` : cap
    },
    parts: [
      ['.a63-Kbd', null],
      ['.a63-Kbd svg', null],
      ['.a63-KbdGroup', null],
    ],
    forced: {},
    /** Every size, alone and inside a tooltip; in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const size of lists.sizes)
          for (const tooltip of [false, true]) out.push({ size, tooltip, state: 'rest', ...look })
      return out
    },
  },

  collapsible: {
    contract: 'packages/ui-foundation/contracts/components/collapsible.json',
    markup({ open, disabled, dir }) {
      const panel = open ? ' data-panel-open' : ''
      const off = disabled ? ' data-disabled' : ''
      const content = open
        ? '<div class="a63-Collapsible-content" data-slot="collapsible-content" data-open style="--collapsible-panel-height: 40px">Hidden content</div>'
        : '<div class="a63-Collapsible-content" data-slot="collapsible-content" data-closed hidden>Hidden content</div>'
      return `<div class="a63-Collapsible" data-slot="collapsible" ${dir ? `dir="${dir}"` : ''}><button type="button" class="a63-Collapsible-trigger" data-slot="collapsible-trigger" aria-expanded="${open}"${panel}${off}${disabled ? ' disabled' : ''}>Toggle<span class="a63-Collapsible-indicator" data-slot="collapsible-indicator" aria-hidden="true"><svg width="24" height="24"></svg></span></button>${content}</div>`
    },
    parts: [
      ['.a63-Collapsible', null],
      ['.a63-Collapsible-trigger', null],
      ['.a63-Collapsible-indicator', null],
      ['.a63-Collapsible-indicator > svg', null],
      ['.a63-Collapsible-content', null],
    ],
    target: '.a63-Collapsible-trigger',
    forced: { rest: [] },
    /** Closed, open and disabled, left to right and right to left, and under reduced motion; in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const [open, disabled] of [
          [false, false],
          [true, false],
          [false, true],
        ])
          for (const dir of [null, 'rtl']) out.push({ state: 'rest', open, disabled, dir, ...look })
      out.push({
        state: 'rest',
        open: true,
        disabled: false,
        dir: null,
        media: 'reduced-motion',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      return out
    },
  },

  breadcrumb: {
    contract: 'packages/ui-foundation/contracts/components/breadcrumb.json',
    markup({ dir }) {
      const chevron =
        '<svg class="a63-Breadcrumb-separator-glyph" width="24" height="24" aria-hidden="true"></svg>'
      return `<nav class="a63-Breadcrumb" data-slot="breadcrumb" aria-label="breadcrumb" ${dir ? `dir="${dir}"` : ''}><ol class="a63-Breadcrumb-list" data-slot="breadcrumb-list"><li class="a63-Breadcrumb-item" data-slot="breadcrumb-item"><a class="a63-Breadcrumb-link" data-slot="breadcrumb-link" href="#home">Home</a></li><li class="a63-Breadcrumb-separator" data-slot="breadcrumb-separator" role="presentation" aria-hidden="true">${chevron}</li><li class="a63-Breadcrumb-item" data-slot="breadcrumb-item"><span class="a63-Breadcrumb-ellipsis" data-slot="breadcrumb-ellipsis" role="presentation"><svg class="a63-Breadcrumb-ellipsis-glyph" width="24" height="24" aria-hidden="true"></svg><span class="a63-Breadcrumb-sr-only">More</span></span></li><li class="a63-Breadcrumb-item" data-slot="breadcrumb-item"><span class="a63-Breadcrumb-page" data-slot="breadcrumb-page" aria-current="page">Glyph Fill</span></li></ol></nav>`
    },
    parts: [
      ['.a63-Breadcrumb', null],
      ['.a63-Breadcrumb-list', null],
      ['.a63-Breadcrumb-item', null],
      ['.a63-Breadcrumb-link', null],
      ['.a63-Breadcrumb-separator', null],
      ['.a63-Breadcrumb-separator-glyph', null],
      ['.a63-Breadcrumb-ellipsis', null],
      ['.a63-Breadcrumb-ellipsis-glyph', null],
      ['.a63-Breadcrumb-sr-only', null],
      ['.a63-Breadcrumb-page', null],
    ],
    target: '.a63-Breadcrumb-link',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /** At rest, hovered and focused, left to right and right to left, and under reduced motion; in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const state of ['rest', 'hover', 'focus-visible'])
          for (const dir of [null, 'rtl']) out.push({ state, dir, ...look })
      out.push({
        state: 'hover',
        dir: null,
        media: 'reduced-motion',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      return out
    },
  },

  'property-row': {
    contract: 'packages/ui-foundation/contracts/components/property-row.json',
    markup({ size, orientation, disabled, dir }) {
      return `<div class="a63-PropertyRow" data-slot="property-row" role="group" data-size="${size}" data-orientation="${orientation}" ${disabled ? 'data-disabled="true"' : ''} ${dir ? `dir="${dir}"` : ''} style="width:280px"><div class="a63-PropertyRow-header" data-slot="property-row-header"><span class="a63-PropertyRow-label" data-slot="property-row-label"><span aria-hidden="true" class="a63-PropertyRow-icon"><svg width="24" height="24" aria-hidden="true"></svg></span><span class="a63-PropertyRow-label-text">Density of the fill</span></span><span class="a63-PropertyRow-value" data-slot="property-row-value">0.42</span><span class="a63-PropertyRow-actions" data-slot="property-row-actions"><button type="button">R</button></span></div><div class="a63-PropertyRow-control" data-slot="property-row-control"><input aria-label="Density"></div></div>`
    },
    parts: [
      ['.a63-PropertyRow', null],
      ['.a63-PropertyRow-header', null],
      ['.a63-PropertyRow-label', null],
      ['.a63-PropertyRow-label-text', null],
      ['.a63-PropertyRow-icon', null],
      ['.a63-PropertyRow-icon > svg', null],
      ['.a63-PropertyRow-value', null],
      ['.a63-PropertyRow-actions', null],
      ['.a63-PropertyRow-control', null],
      ['.a63-PropertyRow-control > *', null],
    ],
    forced: {},
    /** Every size and orientation, enabled and disabled, left to right and right to left; in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const size of lists.sizes)
          for (const orientation of lists.orientations)
            for (const disabled of [false, true])
              for (const dir of [null, 'rtl'])
                out.push({ size, orientation, disabled, dir, state: 'rest', ...look })
      return out
    },
  },

  'scroll-area': {
    contract: 'packages/ui-foundation/contracts/components/scroll-area.json',
    markup({ shown, fade, gutter, showOnHover, touch, dir }) {
      const bar = orientation =>
        `<div class="a63-ScrollArea-scrollbar" data-slot="scroll-area-scrollbar" data-orientation="${orientation}" ${shown ? `data-${shown}=""` : ''}><div class="a63-ScrollArea-thumb" data-slot="scroll-area-thumb"></div></div>`
      const area = `<div class="a63-ScrollArea" data-slot="scroll-area" data-orientation="both" ${showOnHover ? 'data-show-on-hover=""' : ''} ${dir ? `dir="${dir}"` : ''} style="height:80px;width:160px"><div class="a63-ScrollArea-viewport" data-slot="scroll-area-viewport" tabindex="0" data-has-overflow-x="" data-has-overflow-y="" ${fade ? `data-scroll-fade="${fade}"` : ''} ${gutter ? 'data-scrollbar-gutter=""' : ''} style="--scroll-area-overflow-y-end: 40px; --scroll-area-overflow-x-start: 8px"><div class="a63-ScrollArea-content" style="width:320px;height:240px">Content</div></div>${bar('vertical')}${bar('horizontal')}<div class="a63-ScrollArea-corner" data-slot="scroll-area-corner"></div></div>`
      return touch ? `<div data-a63-input="touch">${area}</div>` : area
    },
    parts: [
      ['.a63-ScrollArea', null],
      ['.a63-ScrollArea-viewport', null],
      ['.a63-ScrollArea-scrollbar', null],
      ['.a63-ScrollArea-scrollbar[data-orientation="horizontal"]', null],
      ['.a63-ScrollArea-thumb', null],
      ['.a63-ScrollArea-corner', null],
    ],
    target: '.a63-ScrollArea-viewport',
    forced: { 'focus-visible': ['focus', 'focus-visible'], hover: ['hover'] },
    /** At rest, its scrollbars hovered or scrolling, its viewport focused; each fade, the gutter, show-on-hover (hovered) and touch; left to right and right to left; in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const list = [
        { state: 'rest' },
        { state: 'rest', shown: 'hovering' },
        { state: 'rest', shown: 'scrolling' },
        { state: 'focus-visible' },
        { state: 'rest', fade: 'both' },
        { state: 'rest', fade: 'vertical' },
        { state: 'rest', fade: 'horizontal' },
        { state: 'rest', gutter: true },
        { state: 'rest', touch: true },
        { state: 'rest', showOnHover: true },
      ]
      const out = []
      for (const look of looks)
        for (const c of list) for (const dir of [null, 'rtl']) out.push({ ...c, dir, ...look })
      out.push({
        state: 'rest',
        shown: 'hovering',
        media: 'reduced-motion',
        theme: 'default',
        mode: 'light',
        brand: 'blue',
      })
      return out
    },
  },

  'app-view': {
    contract: 'packages/ui-foundation/contracts/components/app-view.json',
    markup({ layout, chrome, barDividers, span, scroll, bottomInset, dir }) {
      const region = (tag, slot, inner = '') =>
        `<${tag} data-slot="app-view-${slot}" tabindex="0">${inner}</${tag}>`
      const top = region('header', 'top-bar', 'Glyph Fill')
      const columns = `${region('aside', 'rail')}${region('aside', 'panel')}<div class="a63-AppView-resize-handle" data-side="panel" tabindex="0"></div>`
      const main = `${region('main', 'main', 'Main')}${region('aside', 'aside')}<div data-slot="app-view-overlay"><button type="button">A</button></div>`
      const body =
        span === 'main'
          ? `<div data-slot="app-view-body">${columns}<div data-slot="app-view-content">${top}<div data-slot="app-view-body">${main}</div></div></div>`
          : `${top}<div data-slot="app-view-body">${columns}${main}</div>`
      const bars = `<section data-slot="app-view-bottom-bar"><button type="button">B</button><button type="button">C</button></section><div data-slot="app-view-tab-bar">Tabs</div>`
      return `<div class="a63-AppView" data-slot="app-view" data-layout="${layout}" data-chrome="${chrome}" data-top-bar-span="${span}" data-scroll="${scroll}" data-bottom-inset="${bottomInset}" ${barDividers === 'hidden' ? 'data-bar-dividers="hidden"' : ''} data-aside="" ${dir ? `dir="${dir}"` : ''} style="block-size:480px">${body}${bars}</div>`
    },
    parts: [
      ['.a63-AppView', null],
      ['[data-slot="app-view-top-bar"]', null],
      ['[data-slot="app-view-body"]', null],
      ['[data-slot="app-view-content"]', null],
      ['[data-slot="app-view-rail"]', null],
      ['[data-slot="app-view-panel"]', null],
      ['[data-slot="app-view-main"]', null],
      ['[data-slot="app-view-aside"]', null],
      ['[data-slot="app-view-overlay"]', null],
      ['[data-slot="app-view-bottom-bar"]', null],
      ['[data-slot="app-view-tab-bar"]', null],
      ['.a63-AppView-resize-handle', '::after'],
    ],
    target: '[data-slot="app-view-main"]',
    forced: { 'focus-visible': ['focus', 'focus-visible'] },
    /**
     * Every layout and chrome, with the bar dividers shown and hidden, the top bar across the
     * window or over the main region, the main region or the document scrolling, each owner of
     * the bottom inset, at a phone and a wide viewport; in every look the window chromes at rest.
     */
    cases(lists) {
      const full = []
      for (const layout of lists.layouts)
        for (const chrome of lists.chromes)
          for (const barDividers of lists.barDividers)
            for (const span of lists.topBarSpans)
              for (const scroll of lists.scrolls)
                for (const bottomInset of ['tab-bar', 'bottom-bar', 'main'])
                  for (const media of [null, 'phone'])
                    full.push({
                      layout,
                      chrome: layout === 'phone' ? 'flush' : chrome,
                      barDividers,
                      span,
                      scroll,
                      bottomInset,
                      media,
                      state: 'rest',
                    })
      full.push({
        layout: 'window',
        chrome: 'inset',
        barDividers: 'visible',
        span: 'window',
        scroll: 'region',
        bottomInset: 'main',
        state: 'focus-visible',
      })
      full.push({
        layout: 'window',
        chrome: 'flush',
        barDividers: 'visible',
        span: 'window',
        scroll: 'region',
        bottomInset: 'main',
        state: 'rest',
        dir: 'rtl',
      })
      const out = full.map(c => ({ ...c, theme: 'default', mode: 'light', brand: 'blue' }))
      for (const theme of THEMES)
        for (const mode of MODES)
          for (const chrome of lists.chromes)
            out.push({
              layout: 'window',
              chrome,
              barDividers: 'visible',
              span: 'window',
              scroll: 'region',
              bottomInset: 'main',
              state: 'rest',
              theme,
              mode,
              brand: 'blue',
            })
      return out
    },
  },

  form: {
    contract: 'packages/ui-foundation/contracts/components/form.json',
    markup({ invalid }) {
      return `<div class="a63-FormItem" data-slot="form-item" style="width:240px"><label class="a63-Label a63-FormLabel" data-slot="form-label" data-error="${invalid}">Email</label><input class="a63-Input-field" aria-invalid="${invalid}"><p class="a63-FormDescription" data-slot="form-description">We never share it.</p>${invalid ? '<p class="a63-FormMessage" data-slot="form-message">Enter an email address.</p>' : ''}</div>`
    },
    parts: [
      ['.a63-FormItem', null],
      ['.a63-FormLabel', null],
      ['.a63-FormDescription', null],
      ['.a63-FormMessage', null],
    ],
    forced: {},
    /** At rest and invalid, in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const invalid of [false, true])
          out.push({ invalid, state: invalid ? 'invalid' : 'rest', ...look })
      return out
    },
  },

  stat: {
    contract: 'packages/ui-foundation/contracts/components/stat.json',
    markup({ tone }) {
      return `<dl class="a63-Stat" data-slot="stat" style="width:240px"><dt class="a63-Stat-label" data-slot="stat-label">Revenue</dt><dd class="a63-Stat-value" data-slot="stat-value">$12,400</dd><dd class="a63-Stat-change" data-slot="stat-change" data-tone="${tone}"><span aria-hidden="true" class="a63-Stat-icon"><svg width="24" height="24"></svg></span>+4.2%<span class="a63-Stat-comparison" data-slot="stat-comparison">vs last month</span></dd></dl>`
    },
    parts: [
      ['.a63-Stat', null],
      ['.a63-Stat-label', null],
      ['.a63-Stat-value', null],
      ['.a63-Stat-change', null],
      ['.a63-Stat-icon', null],
      ['.a63-Stat-icon > svg', null],
      ['.a63-Stat-comparison', null],
    ],
    forced: {},
    /** Each tone of the change, in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const tone of lists.tones.values) out.push({ tone, state: 'rest', ...look })
      return out
    },
  },

  'preview-card': {
    contract: 'packages/ui-foundation/contracts/components/preview-card.json',
    markup({ phase, side }) {
      const style = phase === 'open' ? '' : ` data-${phase}-style=""`
      return `<div class="a63-PreviewCard-positioner" data-slot="preview-card-positioner" style="position:relative"><div class="a63-PreviewCard-popup" data-slot="preview-card-content" data-side="${side}"${style} style="--available-width:400px;--transform-origin:center top">A long preview of the linked page, wrapped and balanced.</div></div>`
    },
    parts: [
      ['.a63-PreviewCard-positioner', null],
      ['.a63-PreviewCard-popup', null],
    ],
    forced: {},
    /** Open, entering and leaving from each side, in every look. */
    cases() {
      const list = []
      for (const phase of ['open', 'starting', 'ending'])
        for (const side of ['bottom', 'top', 'left', 'right'])
          list.push({ phase, side, state: phase === 'open' ? 'open' : phase })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  'hover-card': {
    contract: 'packages/ui-foundation/contracts/components/hover-card.json',
    markup({ phase, side }) {
      const style = phase === 'open' ? '' : ` data-${phase}-style=""`
      return `<a class="a63-HoverCard-trigger" data-slot="hover-card-trigger" href="#p">@atom63</a><div class="a63-HoverCard-positioner" data-slot="hover-card-positioner" style="position:relative"><div class="a63-HoverCard-popup" data-slot="hover-card-content" data-side="${side}"${style} style="--available-width:400px;--available-height:300px;--transform-origin:center top">A long preview of the linked page, wrapped and balanced.</div></div>`
    },
    parts: [
      ['.a63-HoverCard-positioner', null],
      ['.a63-HoverCard-popup', null],
      ['.a63-HoverCard-trigger', null],
      ['.a63-HoverCard-trigger', '::before'],
    ],
    forced: {},
    /** Open, entering and leaving from each side, in every look. */
    cases() {
      const list = []
      for (const phase of ['open', 'starting', 'ending'])
        for (const side of ['bottom', 'top', 'left', 'right'])
          list.push({ phase, side, state: phase === 'open' ? 'open' : phase })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  popover: {
    contract: 'packages/ui-foundation/contracts/components/popover.json',
    markup({ phase, side, width, dir }) {
      const style = phase === 'open' ? '' : ` data-${phase}-style=""`
      return `<div class="a63-Popover-positioner" data-slot="popover-positioner" style="position:relative" ${dir ? `dir="${dir}"` : ''}><div class="a63-Popover-popup" data-slot="popover-content" data-width="${width}" data-side="${side}"${style} style="--available-width:400px;--available-height:300px;--transform-origin:center top"><div class="a63-Popover-header" data-slot="popover-header"><h2 class="a63-Popover-title" data-slot="popover-title">Dimensions</h2><p class="a63-Popover-description" data-slot="popover-description">Set the size of https://example.com/a-very-long-unbroken-url-to-wrap</p></div></div></div>`
    },
    parts: [
      ['.a63-Popover-positioner', null],
      ['.a63-Popover-popup', null],
      ['.a63-Popover-header', null],
      ['.a63-Popover-title', null],
      ['.a63-Popover-description', null],
    ],
    forced: {},
    /** Each width open, entering and leaving from each side (logical sides in both directions), in every look. */
    cases(lists) {
      const list = []
      for (const width of lists.widths ?? ['reading', 'content'])
        for (const phase of ['open', 'starting', 'ending'])
          for (const side of ['bottom', 'top', 'left', 'right', 'inline-start', 'inline-end'])
            for (const dir of side.startsWith('inline') ? [null, 'rtl'] : [null])
              list.push({ width, phase, side, dir, state: phase })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  tooltip: {
    contract: 'packages/ui-foundation/contracts/components/tooltip.json',
    markup({ phase, instant, swap }) {
      const style = phase === 'open' ? '' : ` data-${phase}-style=""`
      const mark = instant ? ' data-instant=""' : ''
      const label = swap
        ? `<div data-previous=""${style}>Bold</div><div data-current=""${style}>Italic</div>`
        : '<p>Bold text, a label long enough to wrap and balance across two lines</p>'
      return `<button type="button" data-slot="tooltip-trigger">B</button><div class="a63-Tooltip-positioner" data-slot="tooltip-positioner"${mark} style="position:relative;--positioner-width:200px;--positioner-height:60px;--available-width:400px"><div class="a63-Tooltip-popup" data-slot="tooltip-popup"${style}${mark} style="--popup-width:200px;--popup-height:60px;--transform-origin:center bottom"><div class="a63-Tooltip-viewport" data-slot="tooltip-viewport"${mark}>${label}</div></div></div>`
    },
    parts: [
      ['[data-slot="tooltip-trigger"]', null],
      ['.a63-Tooltip-positioner', null],
      ['.a63-Tooltip-popup', null],
      ['.a63-Tooltip-viewport', null],
      ['.a63-Tooltip-viewport p', null],
      ['.a63-Tooltip-viewport [data-previous]', null],
      ['.a63-Tooltip-viewport [data-current]', null],
    ],
    forced: {},
    /** Open, entering and leaving, instant or animated, with one label or two crossfading, in every look. */
    cases() {
      const list = []
      for (const phase of ['open', 'starting', 'ending'])
        for (const instant of [false, true])
          for (const swap of [false, true]) list.push({ phase, instant, swap, state: phase })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  'number-field': {
    contract: 'packages/ui-foundation/contracts/components/number-field.json',
    markup({ size, steppers }) {
      const button = sign =>
        `<div class="a63-InputGroup-addon"${sign === '+' ? ' data-align="inline-end"' : ''} data-slot="input-group-addon"><button type="button" class="a63-Button" data-slot="button" data-size="icon-xs" data-variant="ghost" data-tone="muted" aria-label="${sign}">${sign}</button></div>`
      return `<div class="a63-NumberField" data-size="${size}" data-slot="number-field" style="width:200px"><div class="a63-InputGroup" data-slot="input-group" data-size="${size}" data-variant="default">${steppers ? button('-') : ''}<input class="a63-Input-field a63-NumberField-input" data-slot="number-field-input" value="1200">${steppers ? button('+') : ''}</div></div>`
    },
    parts: [
      ['.a63-NumberField', null],
      ['.a63-NumberField-input', null],
    ],
    forced: {},
    /** Each size with and without step buttons, in every look. */
    cases(lists) {
      const list = []
      for (const size of lists.sizes)
        for (const steppers of [true, false]) list.push({ size, steppers, state: 'rest' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  pagination: {
    contract: 'packages/ui-foundation/contracts/components/pagination.json',
    markup({ width }) {
      const chevron = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>`
      const link = (label, current) =>
        `<li data-slot="pagination-item"><a href="#" class="a63-Button a63-Pagination-link" data-slot="pagination-link" data-size="icon" data-variant="${current ? 'outline' : 'ghost'}" ${current ? 'aria-current="page" data-active="true"' : 'data-active="false"'}>${label}</a></li>`
      return `<nav class="a63-Pagination" data-slot="pagination" aria-label="pagination" style="width:${width}px"><ul class="a63-Pagination-content" data-slot="pagination-content"><li data-slot="pagination-item"><a role="link" aria-disabled="true" data-disabled="" class="a63-Button a63-Pagination-link a63-Pagination-nav-link" data-slot="pagination-link" data-size="md" data-variant="ghost">${chevron}<span class="a63-Pagination-nav-label">Previous</span></a></li>${link('1', true)}${link('2', false)}<li data-slot="pagination-item"><span aria-hidden="true" class="a63-Pagination-ellipsis" data-slot="pagination-ellipsis"><svg class="a63-Pagination-ellipsis-icon" viewBox="0 0 24 24"></svg><span class="a63-Pagination-sr-only">More pages</span></span></li><li data-slot="pagination-item"><a href="#" class="a63-Button a63-Pagination-link a63-Pagination-nav-link" data-slot="pagination-link" data-size="md" data-variant="ghost"><span class="a63-Pagination-nav-label">Next</span>${chevron}</a></li></ul></nav>`
    },
    parts: [
      ['.a63-Pagination', null],
      ['.a63-Pagination-content', null],
      ['.a63-Pagination-nav-link', null],
      ['.a63-Pagination-link[aria-current]', null],
      ['.a63-Pagination-link:not(.a63-Pagination-nav-link):not([aria-current])', null],
      ['.a63-Pagination-ellipsis', null],
      ['.a63-Pagination-ellipsis-icon', null],
      ['.a63-Pagination-nav-label', null],
    ],
    forced: {},
    /** A narrow and a wide row (the labels show from the sm breakpoint), in every look and density. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const width of [320, 720]) out.push({ width, state: 'rest', ...look })
      return out
    },
  },

  rating: {
    contract: 'packages/ui-foundation/contracts/components/rating.json',
    markup({ size, state }) {
      const star =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7h7l-6 4 2 7-6-4-6 4 2-7-6-4h7z"/></svg>'
      if (state === 'read-only')
        return `<div class="a63-Rating" data-slot="rating" role="img" aria-label="2.5 of 3" data-read-only="" data-size="${size}">${[
          1, 0.5, 0,
        ]
          .map(
            share =>
              `<span class="a63-Rating-item" data-slot="rating-item" style="--rating-fill:${share * 100}%"><span class="a63-Rating-icon" data-slot="rating-icon">${star}</span><span class="a63-Rating-icon a63-Rating-icon--filled" data-slot="rating-icon">${star}</span></span>`
          )
          .join('')}</div>`
      const item = (n, on) =>
        `<button type="button" role="radio" class="a63-Rating-item" data-slot="rating-item" ${n === 2 ? 'id="target"' : ''} ${on ? 'data-on=""' : ''} aria-checked="${n === 1}"><span class="a63-Rating-icon" data-slot="rating-icon">${star}</span></button>`
      return `<div class="a63-RadioGroup a63-Rating" data-slot="rating" role="radiogroup" data-size="${size}" ${state === 'disabled' ? 'data-disabled=""' : ''}>${item(1, true)}${item(2, false)}${item(3, false)}</div>`
    },
    parts: [
      ['.a63-Rating', null],
      ['.a63-Rating-item:nth-child(1)', null],
      ['.a63-Rating-item:nth-child(2)', null],
      ['.a63-Rating-item:nth-child(3)', null],
      ['.a63-Rating-item:nth-child(1) .a63-Rating-icon', null],
      ['.a63-Rating-item:nth-child(2) .a63-Rating-icon', null],
      ['.a63-Rating-item:nth-child(3) svg', null],
      ['.a63-Rating-item:nth-child(2) .a63-Rating-icon--filled', null],
      ['.a63-Rating-item:nth-child(2) .a63-Rating-icon--filled svg', null],
    ],
    target: '#target',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Each size, read-only (a full, a half and an empty star) and taking a score in every state; in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const size of lists.sizes)
          for (const state of ['rest', 'read-only', 'hover', 'focus-visible', 'disabled'])
            out.push({ size, state, ...look })
      return out
    },
  },

  'chat-attachment': {
    contract: 'packages/ui-foundation/contracts/components/chat-attachment.json',
    markup({ removable, busy, image }) {
      const preview = busy
        ? '<span class="a63-Spinner" data-slot="spinner" role="status"></span>'
        : image
          ? '<img alt="" class="a63-ChatAttachment-image" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">'
          : '<svg viewBox="0 0 24 24" aria-hidden="true"></svg>'
      const remove = removable
        ? '<button type="button" class="a63-Button a63-ChatAttachment-remove" data-slot="chat-attachment-remove" data-variant="ghost" data-tone="muted" data-size="icon-xs" aria-label="Remove report.pdf"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button>'
        : ''
      return `<ul class="a63-ChatAttachments" data-slot="chat-attachments" style="width:320px"><li class="a63-ChatAttachment" data-slot="chat-attachment" ${removable ? 'data-removable=""' : ''} ${busy ? 'aria-busy="true"' : ''}><span aria-hidden="true" class="a63-ChatAttachment-preview" data-slot="chat-attachment-preview">${preview}</span><span class="a63-ChatAttachment-body"><span class="a63-ChatAttachment-name" data-slot="chat-attachment-name" title="A very long report name that does not fit.pdf">A very long report name that does not fit.pdf</span><span class="a63-ChatAttachment-description" data-slot="chat-attachment-description">PDF</span></span>${remove}</li><li class="a63-ChatAttachment" data-slot="chat-attachment"><span aria-hidden="true" class="a63-ChatAttachment-preview" data-slot="chat-attachment-preview"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></span><span class="a63-ChatAttachment-body"><span class="a63-ChatAttachment-name" data-slot="chat-attachment-name">a.png</span><span class="a63-ChatAttachment-description" data-slot="chat-attachment-description">PNG</span></span></li></ul>`
    },
    parts: [
      ['.a63-ChatAttachments', null],
      ['.a63-ChatAttachment', null],
      ['.a63-ChatAttachment-preview', null],
      ['.a63-ChatAttachment-preview > *', null],
      ['.a63-ChatAttachment-body', null],
      ['.a63-ChatAttachment-name', null],
      ['.a63-ChatAttachment-description', null],
      ['.a63-ChatAttachment-remove', null],
    ],
    forced: {},
    /** A file, a picture and a busy file, each removable or not; in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const removable of [false, true])
          for (const kind of ['file', 'image', 'busy'])
            out.push({
              removable,
              busy: kind === 'busy',
              image: kind === 'image',
              state: 'rest',
              ...look,
            })
      return out
    },
  },

  'chat-approval': {
    contract: 'packages/ui-foundation/contracts/components/chat-approval.json',
    markup({ status }) {
      const svg = '<svg viewBox="0 0 24 24" aria-hidden="true"></svg>'
      const footer =
        status === 'requested'
          ? `<div class="a63-ChatApproval-actions" data-slot="chat-approval-actions"><button type="button" class="a63-Button" data-variant="ghost" data-tone="muted" data-size="sm">Deny</button><button type="button" class="a63-Button" data-variant="default" data-size="sm">Allow</button></div>`
          : `<p class="a63-ChatApproval-result" data-slot="chat-approval-result" tabindex="-1"><span aria-hidden="true" class="a63-ChatApproval-result-icon">${svg}</span>${status === 'allowed' ? 'Allowed' : 'Denied'}</p>`
      return `<div class="a63-ChatApproval" data-slot="chat-approval" data-status="${status}" role="group" aria-labelledby="t" style="width:420px"><div class="a63-ChatApproval-header"><span aria-hidden="true" class="a63-ChatApproval-icon" data-slot="chat-approval-icon">${svg}</span><p class="a63-ChatApproval-title" data-slot="chat-approval-title" id="t">Delete 3 drafts?</p></div><div class="a63-ChatApproval-description" data-slot="chat-approval-description"><p>The drafts in Notes go to the trash.</p></div><div aria-live="polite" class="a63-ChatApproval-footer">${footer}</div></div>`
    },
    parts: [
      ['.a63-ChatApproval', null],
      ['.a63-ChatApproval-header', null],
      ['.a63-ChatApproval-icon', null],
      ['.a63-ChatApproval-icon > svg', null],
      ['.a63-ChatApproval-title', null],
      ['.a63-ChatApproval-description', null],
      ['.a63-ChatApproval-description > p', null],
      ['.a63-ChatApproval-actions', null],
      ['.a63-ChatApproval-result', null],
      ['.a63-ChatApproval-result-icon', null],
    ],
    target: '.a63-ChatApproval-result',
    forced: { 'focus-visible': ['focus', 'focus-visible'] },
    /** Each status, and an answered result with keyboard focus; in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) {
        for (const status of lists.statuses.values) out.push({ status, state: 'rest', ...look })
        out.push({ status: 'allowed', state: 'focus-visible', ...look })
      }
      return out
    },
  },

  frame: {
    contract: 'packages/ui-foundation/contracts/components/frame.json',
    markup({ tray, surface, border, panelBorder }) {
      const panel = (own = '') =>
        `<div class="a63-Frame-panel" data-slot="frame-panel" data-frame-surface="${surface}" data-frame-border="${panelBorder}" ${own}><div class="a63-Frame-header" data-slot="frame-panel-header"><div class="a63-Frame-title" data-slot="frame-panel-title">Storage</div><div class="a63-Frame-description" data-slot="frame-panel-description">12 GB of 50 GB used</div></div><div class="a63-Frame-footer" data-slot="frame-panel-footer">Manage</div></div>`
      return `<div class="a63-Frame" data-slot="frame" data-frame-tray="${tray}" data-frame-panel="${surface}" data-frame-border="${border}" style="width:360px">${panel()}${panel()}</div>`
    },
    parts: [
      ['.a63-Frame', null],
      ['.a63-Frame-panel:first-child', null],
      ['.a63-Frame-panel + .a63-Frame-panel', null],
      ['.a63-Frame-header', null],
      ['.a63-Frame-title', null],
      ['.a63-Frame-description', null],
      ['.a63-Frame-footer', null],
    ],
    forced: {},
    /** Every tray, panel surface and border weight (the tray's and a panel's); in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const tray of lists.trays)
          for (const surface of lists.panelSurfaces)
            for (const border of lists.borders)
              out.push({
                tray,
                surface,
                border,
                panelBorder: border === 'off' ? 'strong' : 'off',
                state: 'rest',
                ...look,
              })
      return out
    },
  },

  'panel-setting-button': {
    contract: 'packages/ui-foundation/contracts/components/panel-setting-button.json',
    markup({ on, state }) {
      return `<button type="button" class="a63-Button a63-PanelSettingButton" data-slot="button" data-variant="outline" data-size="md" ${on ? 'data-active=""' : ''} ${state === 'disabled' ? 'disabled' : ''} style="width:120px"><span class="a63-Button-label" data-slot="button-label"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"></svg><span class="a63-PanelSettingButton-label" data-slot="panel-setting-button-label">Wi-Fi</span></span></button>`
    },
    parts: [
      ['.a63-PanelSettingButton', null],
      ['.a63-PanelSettingButton', '::before'],
      ['.a63-PanelSettingButton', '::after'],
      ['.a63-Button-label', null],
      ['.a63-Button-label > svg', null],
      ['.a63-PanelSettingButton-label', null],
    ],
    target: '.a63-PanelSettingButton',
    forced: {
      hover: ['hover'],
      pressed: ['hover', 'active'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Off and on, at rest, hovered, pressed, focused and disabled; in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const on of [false, true])
          for (const state of ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'])
            out.push({ on, state, ...look })
      return out
    },
  },

  'input-otp': {
    contract: 'packages/ui-foundation/contracts/components/input-otp.json',
    markup({ state, invalidOn }) {
      const invalid = state === 'invalid'
      const box = (n, char, active) =>
        `<div class="a63-InputOTP-slot" data-slot="input-otp-slot" data-active="${active}" ${invalid && invalidOn === 'slot' ? 'aria-invalid="true"' : ''}>${char}${active && !char ? '<div aria-hidden="true" class="a63-InputOTP-caretWrap"><div class="a63-InputOTP-caret"></div></div>' : ''}</div>`
      return `<div class="a63-InputOTP" data-slot="input-otp-container" style="position:relative"><input class="a63-InputOTP-input" data-slot="input-otp" ${state === 'disabled' ? 'disabled' : ''} ${invalid && invalidOn === 'input' ? 'aria-invalid="true"' : ''} style="position:absolute;inset:0;height:100%;opacity:0"><div class="a63-InputOTP-group" data-slot="input-otp-group">${box(1, '4', false)}${box(2, '', true)}${box(3, '', false)}</div><div class="a63-InputOTP-separator" data-slot="input-otp-separator" role="separator"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></div><div class="a63-InputOTP-group" data-slot="input-otp-group">${box(4, '', false)}${box(5, '', false)}</div></div>`
    },
    parts: [
      ['.a63-InputOTP', null],
      ['.a63-InputOTP-input', null],
      ['.a63-InputOTP-group', null],
      ['.a63-InputOTP-slot:first-child', null],
      ['.a63-InputOTP-slot[data-active="true"]', null],
      ['.a63-InputOTP-group:first-child .a63-InputOTP-slot:last-child', null],
      ['.a63-InputOTP-caret', null],
      ['.a63-InputOTP-separator', null],
      ['.a63-InputOTP-separator svg', null],
    ],
    forced: {},
    /** At rest, disabled, and refused on a box or on the hidden input; in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) {
        for (const state of ['rest', 'disabled']) out.push({ state, ...look })
        for (const invalidOn of ['slot', 'input'])
          out.push({ state: 'invalid', invalidOn, ...look })
      }
      return out
    },
  },

  'file-dropzone': {
    contract: 'packages/ui-foundation/contracts/components/file-dropzone.json',
    markup({ orientation, state }) {
      const flags = {
        dragging: 'data-dragging=""',
        invalid: 'data-invalid=""',
        busy: 'data-busy=""',
        disabled: 'data-disabled=""',
      }
      return `<div class="a63-FileDropzone" data-slot="file-dropzone" data-orientation="${orientation}" ${flags[state] ?? ''} style="width:420px"><span aria-hidden class="a63-FileDropzone-icon" data-slot="file-dropzone-icon"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></span><span class="a63-FileDropzone-text"><span class="a63-FileDropzone-label" data-slot="file-dropzone-label">Drop files here</span><span class="a63-FileDropzone-description" data-slot="file-dropzone-description">PNG or PDF, up to 10 MB</span></span><input type="file" class="a63-FileDropzone-input" data-slot="file-dropzone-input" ${state === 'disabled' ? 'disabled' : ''}></div>`
    },
    parts: [
      ['.a63-FileDropzone', null],
      ['.a63-FileDropzone-icon', null],
      ['.a63-FileDropzone-icon svg', null],
      ['.a63-FileDropzone-text', null],
      ['.a63-FileDropzone-label', null],
      ['.a63-FileDropzone-description', null],
      ['.a63-FileDropzone-input', null],
    ],
    target: '.a63-FileDropzone-input',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Each orientation in every state; in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const orientation of lists.orientations)
          for (const state of [
            'rest',
            'hover',
            'focus-visible',
            'dragging',
            'invalid',
            'busy',
            'disabled',
          ])
            out.push({ orientation, state, ...look })
      return out
    },
  },

  'feedback-state': {
    contract: 'packages/ui-foundation/contracts/components/feedback-state.json',
    markup({ size, state }) {
      return `<div class="a63-FeedbackState" data-slot="feedback-state" data-size="${size}" data-state="${state}" role="status" style="width:480px;height:${size === 'widget' ? '320px' : 'auto'}"><div class="a63-FeedbackState-header" data-slot="feedback-state-header"><div class="a63-FeedbackState-media" data-slot="feedback-state-media"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></div><h2 class="a63-FeedbackState-title" data-slot="feedback-state-title">Nothing here yet</h2><div class="a63-FeedbackState-description" data-slot="feedback-state-description">Create a project to <a href="#">get started</a>.</div>${state === 'error' ? '<div class="a63-FeedbackState-detail" data-slot="feedback-state-detail">Network error 503</div>' : ''}</div><div class="a63-FeedbackState-content" data-slot="feedback-state-content"><button type="button" class="a63-Button" data-variant="outline" data-size="sm">Retry</button></div></div>`
    },
    parts: [
      ['.a63-FeedbackState', null],
      ['.a63-FeedbackState-header', null],
      ['.a63-FeedbackState-media', null],
      ['.a63-FeedbackState-media svg', null],
      ['.a63-FeedbackState-title', null],
      ['.a63-FeedbackState-description', null],
      ['.a63-FeedbackState-description a', null],
      ['.a63-FeedbackState-detail', null],
      ['.a63-FeedbackState-content', null],
    ],
    forced: {},
    /** Each size in every state; in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const size of lists.sizes)
          for (const state of lists.states.values) out.push({ size, state, ...look })
      return out
    },
  },

  'chat-sources': {
    contract: 'packages/ui-foundation/contracts/components/chat-sources.json',
    markup({ open, on }) {
      const glyph = '<svg viewBox="0 0 24 24" aria-hidden="true"></svg>'
      const t = part => (part === on ? 'data-compare-target=""' : '')
      const body = (title, host) =>
        `<span aria-hidden="true" class="a63-ChatSource-icon" data-slot="chat-source-icon">${glyph}</span><span class="a63-ChatSource-body"><span class="a63-ChatSource-title">${title}</span>${host ? `<span class="a63-ChatSource-description" data-slot="chat-source-description">${host}</span>` : ''}</span>`
      const list = `<div class="a63-Collapsible-panel a63-ChatSources-content" data-slot="chat-sources-content" data-open=""><ul class="a63-ChatSources-list"><li class="a63-ChatSource" data-slot="chat-source"><a class="a63-ChatSource-link" href="#" ${t('link')}>${body('Release notes for the spring update', 'example.com')}</a></li><li class="a63-ChatSource" data-slot="chat-source"><span class="a63-ChatSource-link">${body('Q3 plan.pdf', '')}</span></li></ul></div>`
      return `<div class="a63-Collapsible a63-ChatSources" data-slot="chat-sources" ${open ? 'data-open=""' : ''} style="width:320px"><button type="button" class="a63-Collapsible-trigger a63-ChatSources-trigger" data-slot="chat-sources-trigger" ${t('trigger')} ${open ? 'data-panel-open="" aria-expanded="true"' : 'aria-expanded="false"'}><span aria-hidden="true" class="a63-ChatSources-icon">${glyph}</span><span class="a63-ChatSources-label">2 sources</span><span class="a63-Collapsible-indicator" data-slot="collapsible-indicator">${glyph}</span></button>${open ? list : ''}</div>`
    },
    parts: [
      ['.a63-ChatSources', null],
      ['.a63-ChatSources-trigger', null],
      ['.a63-ChatSources-trigger', '::before'],
      ['.a63-ChatSources-icon', null],
      ['.a63-ChatSources-icon > svg', null],
      ['.a63-ChatSources-trigger .a63-Collapsible-indicator', null],
      ['.a63-ChatSources-list', null],
      ['.a63-ChatSource', null],
      ['a.a63-ChatSource-link', null],
      ['a.a63-ChatSource-link', '::before'],
      ['span.a63-ChatSource-link', null],
      ['a.a63-ChatSource-link .a63-ChatSource-icon', null],
      ['a.a63-ChatSource-link .a63-ChatSource-icon > svg', null],
      ['.a63-ChatSource-body', null],
      ['a.a63-ChatSource-link .a63-ChatSource-title', null],
      ['span.a63-ChatSource-link .a63-ChatSource-title', null],
      ['.a63-ChatSource-description', null],
    ],
    target: '[data-compare-target]',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /** Closed and open; the trigger and a linked source at rest, under a pointer and focused; in every look. */
    cases() {
      const list = [
        { open: false, on: 'trigger', state: 'rest' },
        { open: true, on: 'trigger', state: 'rest' },
        { open: false, on: 'trigger', state: 'hover' },
        { open: false, on: 'trigger', state: 'focus-visible' },
        { open: true, on: 'link', state: 'hover' },
        { open: true, on: 'link', state: 'focus-visible' },
      ]
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  sheet: {
    contract: 'packages/ui-foundation/contracts/components/sheet.json',
    markup({ side, variant, footerVariant, motion, close, panel, dir }) {
      const motionAttribute = motion ? ` data-${motion}-style=""` : ''
      const closeButton = close
        ? '<button type="button" class="a63-Button a63-Sheet-close-button" data-slot="sheet-close-button" data-variant="ghost" data-size="icon" aria-label="Close"><svg width="16" height="16" aria-hidden="true"></svg></button>'
        : ''
      const body = panel
        ? '<div class="a63-Sheet-panel" data-slot="sheet-panel"><p>Name</p></div>'
        : ''
      return `<div ${dir ? `dir="${dir}"` : ''} style="position:relative;transform:translateZ(0);block-size:480px;inline-size:100%;overflow:hidden"><div class="a63-Sheet-backdrop" data-slot="sheet-backdrop"${motionAttribute}></div><div class="a63-Sheet-viewport" data-slot="sheet-viewport" data-side="${side}" data-variant="${variant}"><div class="a63-Sheet-popup" data-slot="sheet-popup" data-side="${side}" data-variant="${variant}"${motionAttribute}><div class="a63-Sheet-header" data-slot="sheet-header"><h2 class="a63-Sheet-title" data-slot="sheet-title">Edit profile</h2><p class="a63-Sheet-description" data-slot="sheet-description">Make changes to your profile.</p></div>${body}<div class="a63-Sheet-footer" data-slot="sheet-footer" data-variant="${footerVariant}"><button type="button">Cancel</button><button type="button">Save</button></div>${closeButton}</div></div></div>`
    },
    parts: [
      ['.a63-Sheet-backdrop', null],
      ['.a63-Sheet-viewport', null],
      ['.a63-Sheet-popup', null],
      ['.a63-Sheet-header', null],
      ['.a63-Sheet-title', null],
      ['.a63-Sheet-description', null],
      ['.a63-Sheet-panel', null],
      ['.a63-Sheet-footer', null],
      ['.a63-Sheet-close-button', null],
    ],
    forced: { 'focus-visible': ['focus', 'focus-visible'] },
    target: '.a63-Sheet-close-button',
    /**
     * Every side, variant and footer variant, at rest, entering, leaving and with the close button
     * focused, with and without the close button and a panel, left to right and right to left; at
     * a phone, each side of each viewport step and wide; in three looks, and every look at rest;
     * under reduced motion.
     */
    cases(lists) {
      const list = []
      for (const side of lists.sides)
        for (const variant of lists.variants)
          for (const footerVariant of lists.footerVariants)
            for (const media of VIEWPORTS) {
              const base = {
                side,
                variant,
                footerVariant,
                motion: null,
                close: true,
                panel: true,
                dir: null,
                media,
              }
              list.push({ ...base, state: 'rest' })
              list.push({ ...base, motion: 'starting', state: 'rest' })
              list.push({ ...base, motion: 'ending', state: 'rest' })
              list.push({ ...base, state: 'focus-visible' })
              list.push({ ...base, close: false, panel: false, state: 'rest' })
              list.push({ ...base, dir: 'rtl', state: 'rest' })
            }
      for (const side of lists.sides)
        list.push({
          side,
          variant: 'default',
          footerVariant: 'default',
          motion: 'ending',
          close: true,
          panel: true,
          dir: null,
          media: 'reduced-motion',
          state: 'rest',
        })
      const looks = [
        { theme: 'default', mode: 'light', brand: 'blue' },
        { theme: 'default', mode: 'dark', brand: 'blue' },
        { theme: 'modern', mode: 'dark', brand: 'blue' },
      ]
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const theme of THEMES)
        for (const mode of MODES)
          for (const variant of lists.variants)
            out.push({
              side: 'inline-end',
              variant,
              footerVariant: 'default',
              motion: null,
              close: true,
              panel: true,
              dir: null,
              media: null,
              state: 'rest',
              theme,
              mode,
              brand: 'blue',
            })
      return out
    },
  },

  'navigation-menu': {
    contract: 'packages/ui-foundation/contracts/components/navigation-menu.json',
    markup({ open, disabled, current, motion, on, dir }) {
      const mark = which => (on === which ? ' data-target=""' : '')
      const motionAttribute = motion ? ` data-${motion}-style=""` : ''
      const dirAttribute = dir ? ` dir="${dir}"` : ''
      return `<div${dirAttribute} style="position:relative;transform:translateZ(0);block-size:360px;inline-size:100%"><nav class="a63-NavigationMenu" data-slot="navigation-menu"><ul class="a63-NavigationMenu-list" data-slot="navigation-menu-list"><li class="a63-NavigationMenu-item" data-slot="navigation-menu-item"><button type="button" class="a63-NavigationMenu-trigger" data-slot="navigation-menu-trigger"${open ? ' data-popup-open=""' : ''}${disabled ? ' data-disabled=""' : ''}${mark('trigger')}>Products<span class="a63-NavigationMenu-trigger-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="m6 9 6 6 6-6"/></svg></span></button></li><li class="a63-NavigationMenu-item" data-slot="navigation-menu-item"><a class="a63-NavigationMenu-link" data-slot="navigation-menu-link" href="#pricing">Pricing</a></li></ul></nav><div class="a63-NavigationMenu-positioner" data-slot="navigation-menu-positioner" style="position:absolute;inset-block-start:48px;inset-inline-start:0"><div class="a63-NavigationMenu-popup" data-slot="navigation-menu-popup"${motionAttribute}><div class="a63-NavigationMenu-viewport" data-slot="navigation-menu-viewport"><div class="a63-NavigationMenu-content" data-slot="navigation-menu-content"${motionAttribute}><a class="a63-NavigationMenu-link" data-slot="navigation-menu-link" href="#docs"${current ? ' data-active=""' : ''}${mark('link')}><svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="8"/></svg>Docs</a></div></div></div></div></div>`
    },
    parts: [
      ['.a63-NavigationMenu', null],
      ['.a63-NavigationMenu-list', null],
      ['.a63-NavigationMenu-item', null],
      ['.a63-NavigationMenu-trigger', null],
      ['.a63-NavigationMenu-trigger-icon', null],
      ['.a63-NavigationMenu-positioner', null],
      ['.a63-NavigationMenu-popup', null],
      ['.a63-NavigationMenu-viewport', null],
      ['.a63-NavigationMenu-content', null],
      ['.a63-NavigationMenu-content .a63-NavigationMenu-link', null],
      ['.a63-NavigationMenu-content .a63-NavigationMenu-link svg', null],
    ],
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    target: '[data-target]',
    /**
     * The title closed, open, disabled, open and disabled; the link plain and current; each
     * hovered and focused, on the title and on the link; the popup and the panel entering and
     * leaving; right to left; at a phone, each side of each viewport step and wide; in three
     * looks, every look at rest; under reduced motion and forced colours.
     */
    cases() {
      const list = []
      for (const media of VIEWPORTS) {
        const base = {
          open: false,
          disabled: false,
          current: false,
          motion: null,
          on: null,
          dir: null,
          media,
        }
        for (const open of [false, true])
          for (const disabled of [false, true])
            for (const current of [false, true])
              list.push({ ...base, open, disabled, current, state: 'rest' })
        for (const on of ['trigger', 'link'])
          for (const state of ['hover', 'focus-visible'])
            for (const current of [false, true]) {
              list.push({ ...base, on, current, state })
              list.push({ ...base, on, current, open: true, state })
            }
        for (const motion of ['starting', 'ending'])
          list.push({ ...base, open: true, motion, state: 'rest' })
        list.push({ ...base, open: true, current: true, dir: 'rtl', state: 'rest' })
      }
      for (const media of ['reduced-motion', 'forced-colors'])
        for (const motion of [null, 'ending'])
          list.push({
            open: true,
            disabled: false,
            current: true,
            motion,
            on: null,
            dir: null,
            media,
            state: 'rest',
          })
      const looks = [
        { theme: 'default', mode: 'light', brand: 'blue' },
        { theme: 'default', mode: 'dark', brand: 'blue' },
        { theme: 'modern', mode: 'dark', brand: 'blue' },
      ]
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const theme of THEMES)
        for (const mode of MODES)
          out.push({
            open: true,
            disabled: false,
            current: true,
            motion: null,
            on: null,
            dir: null,
            media: null,
            state: 'rest',
            theme,
            mode,
            brand: 'blue',
          })
      return out
    },
  },

  drawer: {
    contract: 'packages/ui-foundation/contracts/components/drawer.json',
    markup({ direction, footerVariant, dragging, motion, modal }) {
      const swiping = dragging ? ' data-swiping=""' : ''
      const motionAttribute = motion ? ` data-${motion}-style=""` : ''
      return `<div style="position:relative;transform:translateZ(0);block-size:480px;inline-size:100%;overflow:hidden"><div class="a63-Drawer-overlay" data-slot="drawer-overlay"${swiping}${motionAttribute}></div><div class="a63-Drawer-viewport" data-slot="drawer-viewport" data-side="${direction}" data-modal="${modal}"><div class="a63-Drawer-content" data-slot="drawer-content" data-side="${direction}"${swiping}${motionAttribute}><div class="a63-Drawer-contentInner" data-slot="drawer-content-inner"><div class="a63-Drawer-handle" data-slot="drawer-handle"></div><div class="a63-Drawer-header" data-slot="drawer-header"><h2 class="a63-Drawer-title" data-slot="drawer-title">Move to folder</h2><p class="a63-Drawer-description" data-slot="drawer-description">Choose where the file goes.</p></div><div class="a63-Drawer-body" data-slot="drawer-body"><p>Body</p></div><div class="a63-Drawer-footer" data-slot="drawer-footer" data-variant="${footerVariant}"><button type="button">Move</button></div></div></div></div></div>`
    },
    parts: [
      ['.a63-Drawer-overlay', null],
      ['.a63-Drawer-viewport', null],
      ['.a63-Drawer-content', null],
      ['.a63-Drawer-contentInner', null],
      ['.a63-Drawer-handle', null],
      ['.a63-Drawer-header', null],
      ['.a63-Drawer-title', null],
      ['.a63-Drawer-description', null],
      ['.a63-Drawer-body', null],
      ['.a63-Drawer-footer', null],
    ],
    forced: { 'focus-visible': ['focus', 'focus-visible'] },
    target: '.a63-Drawer-content',
    /**
     * Every direction and footer variant, dragged or not, modal or not, entering and leaving, and
     * focused; at a phone, each side of each viewport step and wide; in three looks, and every
     * look at rest; under reduced motion.
     */
    cases(lists) {
      const list = []
      for (const direction of lists.directions)
        for (const footerVariant of lists.footerVariants)
          for (const media of VIEWPORTS) {
            const base = {
              direction,
              footerVariant,
              dragging: false,
              motion: null,
              modal: 'true',
              media,
            }
            list.push({ ...base, state: 'rest' })
            list.push({ ...base, dragging: true, state: 'rest' })
            list.push({ ...base, motion: 'starting', state: 'rest' })
            list.push({ ...base, motion: 'ending', state: 'rest' })
            list.push({ ...base, modal: 'false', state: 'rest' })
            list.push({ ...base, state: 'focus-visible' })
          }
      for (const direction of lists.directions)
        for (const motion of [null, 'ending'])
          list.push({
            direction,
            footerVariant: 'default',
            dragging: false,
            motion,
            modal: 'true',
            media: 'reduced-motion',
            state: 'rest',
          })
      const looks = [
        { theme: 'default', mode: 'light', brand: 'blue' },
        { theme: 'default', mode: 'dark', brand: 'blue' },
        { theme: 'modern', mode: 'dark', brand: 'blue' },
      ]
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const theme of THEMES)
        for (const mode of MODES)
          for (const direction of lists.directions)
            out.push({
              direction,
              footerVariant: 'default',
              dragging: false,
              motion: null,
              modal: 'true',
              media: null,
              state: 'rest',
              theme,
              mode,
              brand: 'blue',
            })
      return out
    },
  },

  'inform-banner': {
    contract: 'packages/ui-foundation/contracts/components/inform-banner.json',
    /** The inform package's stylesheet, which ui-react's recipes do not hold. */
    stylesheets: ['packages/inform/src/styles.css'],
    markup({ severity, title, actions, dismiss }) {
      // The border class is what the banner set before its recipe; the recipe reads data-severity.
      return `<div class="a63-InformBanner a63-Inform-border-${severity}" data-severity="${severity}" data-slot="inform-banner" role="status"><span class="a63-Inform-slot a63-InformIconSlot" data-slot="inform-icon"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"></circle></svg></span><div class="a63-Inform-content">${title ? `<p class="a63-Inform-title a63-Inform-text-${severity}">Update ready</p>` : ''}<p class="a63-Inform-body">A new version is ready to install.</p>${actions ? '<div class="a63-InformActions"><button type="button" class="a63-Button">Reload</button></div>' : ''}</div>${dismiss ? '<button type="button" class="a63-Inform-slot a63-InformDismissButton" aria-label="Dismiss">×</button>' : ''}</div>`
    },
    parts: [
      ['.a63-InformBanner', null],
      ['.a63-InformIconSlot', null],
      ['.a63-Inform-content', null],
      ['.a63-Inform-title', null],
      ['.a63-Inform-body', null],
      ['.a63-InformActions', null],
      ['.a63-InformDismissButton', null],
    ],
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    target: '.a63-InformDismissButton',
    /** Every severity, with and without a title, actions and the dismiss control (at rest, hovered and focused); in every look. */
    cases(lists) {
      const list = []
      for (const severity of lists.severities)
        for (const title of [false, true])
          for (const actions of [false, true])
            for (const state of ['rest', 'hover', 'focus-visible'])
              list.push({ severity, title, actions, dismiss: true, state })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'inform-corner-flyout': {
    contract: 'packages/ui-foundation/contracts/components/inform-corner-flyout.json',
    stylesheets: ['packages/inform/src/styles.css'],
    markup({ severity, phase, thumb }) {
      const state = phase === 'rest' ? 'entering' : 'entered'
      const lead = thumb
        ? '<span class="a63-InformThumbnail" data-slot="inform-thumbnail"><img alt=""></span>'
        : '<span class="a63-Inform-slot a63-InformIconSlot" data-slot="inform-icon"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"></circle></svg></span>'
      return `<div data-slot="inform-flyout-stack" class="a63-InformFlyoutStack" data-placement="bottom-right" style="position:relative"><div class="a63-InformFlyoutStack-item" data-slot="inform-flyout-item"><div class="a63-InformCornerFlyout" data-severity="${severity}" data-state="${state}"${phase === 'leaving' ? ' data-leaving=""' : ''} role="status"><div class="a63-Inform-row">${lead}<div class="a63-Inform-content"><p class="a63-Inform-title a63-Inform-text-${severity}">Update ready</p><p class="a63-Inform-body">A new version is ready.</p><div class="a63-InformActions"><button type="button" class="a63-Button">Reload</button></div></div><button type="button" class="a63-Inform-slot a63-InformDismissButton" aria-label="Dismiss">×</button></div></div></div></div>`
    },
    parts: [
      ['.a63-InformFlyoutStack', null],
      ['.a63-InformFlyoutStack-item', null],
      ['.a63-InformCornerFlyout', null],
      ['.a63-InformThumbnail', null],
      ['.a63-Inform-title', null],
      ['.a63-InformActions', null],
    ],
    forced: {},
    /** Every severity, entering, entered and leaving, with a glyph or a thumbnail; under reduced motion too; in every look. */
    cases(lists) {
      const list = []
      for (const severity of lists.severities)
        for (const phase of ['rest', 'entered', 'leaving'])
          for (const thumb of [false, true])
            for (const media of [null, 'reduced-motion'])
              list.push({ severity, phase, thumb, state: 'rest', ...(media ? { media } : {}) })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'inform-spotlight': {
    contract: 'packages/ui-foundation/contracts/components/inform-spotlight.json',
    stylesheets: ['packages/inform/src/styles.css'],
    markup({ severity }) {
      return `<div style="position:relative;block-size:220px;transform:translateZ(0)"><div class="a63-InformSpotlight" style="position:absolute"><div class="a63-InformSpotlight-cutout" style="top:20px;left:20px;width:80px;height:32px"></div><div class="a63-InformSpotlight-bubble" data-severity="${severity}" role="dialog" tabindex="-1" data-target="" style="top:64px;left:20px"><div class="a63-Inform-row"><span class="a63-Inform-slot a63-InformIconSlot" data-slot="inform-icon"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"></circle></svg></span><div class="a63-Inform-content"><p class="a63-Inform-title a63-Inform-text-${severity}">New filter</p><p class="a63-Inform-body">Narrow the list by tag.</p><div class="a63-InformActions"><button type="button" class="a63-Button">Got it</button></div></div></div></div></div></div>`
    },
    parts: [
      ['.a63-InformSpotlight', null],
      ['.a63-InformSpotlight-cutout', null],
      ['.a63-InformSpotlight-bubble', null],
      ['.a63-Inform-title', null],
      ['.a63-InformActions', null],
    ],
    forced: { 'focus-visible': ['focus', 'focus-visible'] },
    target: '[data-target]',
    /** Every severity, at rest and with keyboard focus on the bubble; under reduced motion too; in every look. */
    cases(lists) {
      const list = []
      for (const severity of lists.severities)
        for (const state of ['rest', 'focus-visible'])
          for (const media of [null, 'reduced-motion'])
            list.push({ severity, state, ...(media ? { media } : {}) })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'inform-dialog': {
    contract: 'packages/ui-foundation/contracts/components/inform-dialog.json',
    stylesheets: ['packages/inform/src/styles.css'],
    markup({ severity, plate }) {
      return `<div class="a63-Dialog-popup a63-InformDialog" data-slot="dialog-popup" data-severity="${severity}" role="dialog" style="position:relative;inset:auto;transform:none;opacity:1"><div class="a63-Dialog-header" data-slot="dialog-header">${plate ? '<div class="a63-InformMedia" data-slot="inform-media"><img alt=""></div>' : ''}<div class="a63-InformDialog-row"><span class="a63-Inform-slot a63-InformIconSlot" data-slot="inform-icon"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"></circle></svg></span><div class="a63-InformDialog-text"><h2 class="a63-Dialog-title a63-Inform-text-${severity}" data-slot="dialog-title">Update ready</h2><p class="a63-Dialog-description" data-slot="dialog-description">Reload to finish installing.</p></div></div></div></div>`
    },
    parts: [
      ['.a63-InformDialog', null],
      ['.a63-InformMedia', null],
      ['.a63-InformDialog-row', null],
      ['.a63-InformDialog-text', null],
      ['.a63-Dialog-title', null],
      ['.a63-Dialog-description', null],
    ],
    forced: {},
    /** Every severity, with and without a media plate; in every look. */
    cases(lists) {
      const list = []
      for (const severity of lists.severities)
        for (const plate of [false, true]) list.push({ severity, plate, state: 'rest' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  image: {
    contract: 'packages/ui-foundation/contracts/components/image.json',
    markup() {
      return `<div class="a63-Image" data-slot="image" style="position:relative;inline-size:80px;block-size:60px;border-radius:8px"><img alt=""></div>`
    },
    parts: [
      ['.a63-Image', null],
      ['.a63-Image', '::after'],
    ],
    forced: {},
    /** The edge, in forced colours too; in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const media of [null, 'forced-colors'])
          out.push({ state: 'rest', ...look, ...(media ? { media } : {}) })
      return out
    },
  },
  'ui-provider': {
    contract: 'packages/ui-foundation/contracts/components/ui-provider.json',
    markup() {
      return `<div class="a63-UIProvider"><p class="probe-text">Text</p><button type="button" class="probe-button">Go</button><div class="a63-Atom63Theme" data-a63-mode="dark"><p class="probe-nested">Nested</p></div></div>`
    },
    parts: [
      ['.a63-UIProvider', null],
      ['.probe-text', null],
      ['.probe-button', null],
      ['.a63-Atom63Theme', null],
      ['.probe-nested', null],
    ],
    forced: {},
    /** The scope, a control in it and a nested theme scope; in every look. */
    cases() {
      return THEMES.flatMap(theme =>
        MODES.map(mode => ({ state: 'rest', theme, mode, brand: 'blue' }))
      )
    },
  },
  'media-lightbox': {
    contract: 'packages/ui-foundation/contracts/components/media-lightbox.json',
    markup({ paging }) {
      return `<div data-slot="media-lightbox"${paging ? ' data-paging=""' : ''} style="position:relative"><button type="button" class="a63-media-lightbox-on-media" data-target="" aria-label="Close">×</button><div data-slot="media-lightbox-toolbar"><button type="button" class="a63-Button probe-icon" data-slot="button" data-size="icon-sm" data-variant="ghost" aria-label="Share">s</button><button type="button" class="a63-Button probe-glass" data-slot="button" data-size="sm" data-variant="glass">Glass</button><button type="button" class="a63-Button probe-overlay" data-slot="button" data-size="sm" data-variant="overlay">Overlay</button></div><div data-slot="media-lightbox-actions"><button type="button" class="a63-Button probe-action" data-slot="button" data-size="sm" data-variant="outline">Save</button></div><div class="a63-media-lightbox-zoom-cursor"></div></div>`
    },
    parts: [
      ["[data-slot='media-lightbox']", null],
      ['.a63-media-lightbox-on-media', null],
      ['.probe-icon', null],
      ['.probe-glass', null],
      ['.probe-overlay', null],
      ['.probe-action', null],
      ['.a63-media-lightbox-zoom-cursor', null],
    ],
    forced: { hover: ['hover'] },
    target: '[data-target]',
    /** At rest and paging, with a built-in control at rest and hovered; in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const paging of [false, true])
          for (const state of ['rest', 'hover']) out.push({ paging, state, ...look })
      return out
    },
  },
  'color-slider': {
    contract: 'packages/ui-foundation/contracts/components/color-slider.json',
    markup({ dir }) {
      return `<div class="a63-ColorSlider" data-slot="color-slider" dir="${dir}" style="inline-size:200px;--color-slider-track:linear-gradient(to right in oklch, red, blue);--color-slider-track-rtl:linear-gradient(to left in oklch, red, blue);--color-slider-thumb:blue;--a63-color-slider-track:linear-gradient(to right in oklch, red, blue);--a63-color-slider-track-rtl:linear-gradient(to left in oklch, red, blue);--a63-color-slider-thumb:blue"><div class="a63-Slider" data-slot="slider" data-orientation="horizontal" data-tone="neutral"><div class="a63-Slider-control"><div class="a63-Slider-track"><div class="a63-Slider-indicator" style="inline-size:50%"></div><div class="a63-Slider-thumb" style="inset-inline-start:50%"><input type="range" aria-label="Colour" style="opacity:0;position:absolute"></div></div></div></div></div>`
    },
    parts: [
      ['.a63-ColorSlider', null],
      ['.a63-Slider', null],
      ['.a63-Slider-track', null],
      ['.a63-Slider-indicator', null],
      ['.a63-Slider-thumb', null],
    ],
    forced: {},
    /** Left to right and right to left, under reduced motion too; in every look. */
    cases() {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const dir of ['ltr', 'rtl'])
          for (const media of [null, 'reduced-motion'])
            out.push({ dir, state: 'rest', ...look, ...(media ? { media } : {}) })
      return out
    },
  },
  marquee: {
    contract: 'packages/ui-foundation/contracts/components/marquee.json',
    markup({ orientation, paused, pauseOnHover, toggle }) {
      const track = index =>
        `<div class="a63-Marquee-track" data-slot="marquee-track" data-orientation="${orientation}"${paused ? ' data-paused=""' : ''}${pauseOnHover ? ' data-pause-on-hover=""' : ''}${index > 0 ? ' aria-hidden="true" inert' : ''}><span>Alpha</span><span>Beta</span><span>Gamma</span><span>Delta</span></div>`
      return `<div style="inline-size:240px;block-size:200px"><div class="a63-Marquee" data-slot="marquee" data-orientation="${orientation}" data-target="" style="--gap: var(--a63-space-4, 1rem)">${track(0)}${track(1)}${toggle ? '<button type="button" class="a63-Button a63-Marquee-control" aria-label="Pause">II</button>' : ''}</div></div>`
    },
    parts: [
      ['.a63-Marquee', null],
      ['.a63-Marquee-track', null],
      ['.a63-Marquee-track:nth-child(2)', null],
      ['.a63-Marquee-control', null],
    ],
    forced: { hover: ['hover'], 'focus-within': ['focus-within'] },
    target: '[data-target]',
    /** Each orientation, paused or not, pausing on hover or not, with and without the toggle, at rest, hovered and with focus in it; under reduced motion; in three looks. */
    cases(lists) {
      const list = []
      for (const orientation of ['horizontal', 'vertical'])
        for (const paused of [false, true])
          for (const pauseOnHover of [false, true])
            for (const toggle of [false, true])
              for (const state of ['rest', 'hover', 'focus-within'])
                for (const media of [null, 'reduced-motion'])
                  list.push({
                    orientation,
                    paused,
                    pauseOnHover,
                    toggle,
                    state,
                    ...(media ? { media } : {}),
                  })
      const looks = [
        { theme: 'default', mode: 'light', brand: 'blue' },
        { theme: 'default', mode: 'dark', brand: 'blue' },
        { theme: 'modern', mode: 'dark', brand: 'blue' },
      ]
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'text-ticker': {
    contract: 'packages/ui-foundation/contracts/components/text-ticker.json',
    markup({ overflowing, autoplay, once, paused, control }) {
      const flags = [
        overflowing && ' data-overflowing=""',
        autoplay && ' data-autoplay=""',
        once && ' data-once=""',
        paused && ' data-paused=""',
        control && ' data-control=""',
      ]
        .filter(Boolean)
        .join('')
      return `<div style="inline-size:160px"><span class="a63-TextTicker a63-TextTicker--marquee" data-slot="text-ticker" data-variant="marquee" data-target=""${flags} style="--text-ticker-gap:1.5rem;--text-ticker-delay:0ms;--text-ticker-duration:8s"><span class="a63-TextTicker-viewport"><span aria-hidden="true" class="a63-TextTicker-measure">A line far too long to fit here</span><span class="a63-TextTicker-content" data-slot="text-ticker-content">A line far too long to fit here</span><span class="a63-TextTicker-marqueeLayer" data-slot="text-ticker-marquee"><span aria-hidden="true" class="a63-TextTicker-marqueeTrack"><span class="a63-TextTicker-marqueeCopy">A line far too long to fit here</span><span class="a63-TextTicker-marqueeCopy">A line far too long to fit here</span></span></span></span>${control ? '<button type="button" class="a63-Button a63-TextTicker-control" aria-label="Pause">II</button>' : ''}</span></div>`
    },
    parts: [
      ['.a63-TextTicker', null],
      ['.a63-TextTicker-viewport', null],
      ['.a63-TextTicker-content', null],
      ['.a63-TextTicker-marqueeLayer', null],
      ['.a63-TextTicker-marqueeTrack', null],
      ['.a63-TextTicker-marqueeCopy + .a63-TextTicker-marqueeCopy', null],
    ],
    forced: {
      hover: ['hover'],
      'focus-within': ['focus-within'],
      'focus-visible': ['focus', 'focus-visible', 'focus-within'],
    },
    target: '[data-target]',
    /** A line that fits or overflows, autoplaying (once or looping, paused or not, with or without the toggle) or not, at rest, hovered, with focus in it or focused itself; under reduced motion; in three looks. */
    cases() {
      const list = []
      const plays = [
        { autoplay: false, once: false, paused: false, control: false },
        { autoplay: true, once: false, paused: false, control: true },
        { autoplay: true, once: true, paused: false, control: false },
        { autoplay: true, once: false, paused: true, control: false },
      ]
      for (const overflowing of [false, true])
        for (const play of plays)
          for (const state of ['rest', 'hover', 'focus-within', 'focus-visible'])
            for (const media of [null, 'reduced-motion'])
              list.push({ overflowing, ...play, state, ...(media ? { media } : {}) })
      const looks = [
        { theme: 'default', mode: 'light', brand: 'blue' },
        { theme: 'default', mode: 'dark', brand: 'blue' },
        { theme: 'modern', mode: 'dark', brand: 'blue' },
      ]
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
  'layered-scene': {
    contract: 'packages/ui-foundation/contracts/components/layered-scene.json',
    markup({ placement, width, phone }) {
      return `<section class="a63-LayeredScene" data-slot="layered-scene" data-placement="${placement}" data-width="${width}" style="block-size:640px"><div class="a63-ArtPlate a63-LayeredScene-plate" data-slot="art-plate"></div><div class="a63-LayeredScene-content" data-slot="layered-scene-content"><h2>Spatial audio</h2><p>A study of sound in a small room.</p></div><div class="a63-LayeredScene-stage" data-slot="layered-scene-stage"><p>Stage</p></div><div aria-hidden="true" class="a63-LayeredScene-foreground" data-phone="${phone}" data-slot="layered-scene-foreground" style="--a63-art-plate-focus: 30% 60%; --a63-art-plate-focus-mobile: 70% 20%"><img alt=""></div></section>`
    },
    parts: [
      ['.a63-LayeredScene', null],
      ['.a63-LayeredScene-plate', null],
      ['.a63-LayeredScene-content', null],
      ['.a63-LayeredScene-stage', null],
      ['.a63-LayeredScene-foreground', null],
      ['.a63-LayeredScene-foreground img', null],
    ],
    forced: {},
    /** Every placement, width and phone opt-in, at a phone, each side of each viewport step and wide; in three looks. */
    cases(lists) {
      const list = []
      for (const placement of lists.placements.values)
        for (const width of lists.widths.values)
          for (const phone of ['hide', 'show'])
            for (const media of VIEWPORTS)
              list.push({ placement, width, phone, media, state: 'rest' })
      const looks = [
        { theme: 'default', mode: 'light', brand: 'blue' },
        { theme: 'default', mode: 'dark', brand: 'blue' },
        { theme: 'modern', mode: 'dark', brand: 'blue' },
      ]
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  'art-plate': {
    contract: 'packages/ui-foundation/contracts/components/art-plate.json',
    markup({ size, safeArea, tone, veil }) {
      return `<div style="width:900px"><section class="a63-ArtPlate" data-slot="art-plate" data-size="${size}" data-safe-area="${safeArea}" data-tone="${tone}" data-veil="${veil}" style="--a63-art-plate-focus: 30% 60%"><div class="a63-ArtPlate-image" data-slot="art-plate-image"><img alt="" class="h-full" style="width:100%;height:100%;object-fit:cover"></div><div class="a63-ArtPlate-content" data-slot="art-plate-content"><h2>Spatial audio</h2><p>A study of sound in a small room.</p></div></section></div>`
    },
    parts: [
      ['.a63-ArtPlate', null],
      ['.a63-ArtPlate', '::before'],
      ['.a63-ArtPlate-image', null],
      ['.a63-ArtPlate-image img', null],
      ['.a63-ArtPlate-content', null],
    ],
    forced: {},
    /** Every size, safe area, tone and veil; in every look. */
    cases(lists) {
      const list = []
      for (const size of lists.sizes.values)
        for (const safeArea of lists.safeAreas.values)
          for (const tone of lists.tones.values)
            for (const veil of lists.veils.values)
              list.push({ size, safeArea, tone, veil, state: 'rest' })
      const looks = [
        { theme: 'default', mode: 'light', brand: 'blue' },
        { theme: 'default', mode: 'dark', brand: 'blue' },
        { theme: 'modern', mode: 'dark', brand: 'blue' },
      ]
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  'media-tile': {
    contract: 'packages/ui-foundation/contracts/components/media-tile.json',
    markup({ size, tone, pressed, muted, disabled, extras, state }) {
      const svg = '<svg viewBox="0 0 24 24" aria-hidden="true"></svg>'
      const t = part =>
        (state === 'focus-visible' ? 'button' : 'root') === part ? 'data-compare-target=""' : ''
      const corner = extras
        ? `<span class="a63-MediaTile-corner" data-slot="media-tile-corner">${svg}</span>`
        : ''
      const actions = extras
        ? `<span class="a63-MediaTile-actions" data-slot="media-tile-actions"><button type="button" class="a63-Button" data-variant="ghost" data-tone="muted" data-size="icon-xs" aria-label="More">${svg}</button></span>`
        : ''
      return `<div style="width:200px"><div class="a63-MediaTile" data-slot="media-tile" ${t('root')} data-size="${size}" ${tone === 'neutral' ? '' : `data-tone="${tone}"`} ${muted ? 'data-muted=""' : ''} ${disabled ? 'data-disabled=""' : ''} style="--media-tile-aspect: 4 / 3"><button type="button" class="a63-MediaTile-button" data-slot="media-tile-button" ${t('button')} aria-pressed="${pressed}" ${pressed ? 'data-pressed=""' : ''} ${disabled ? 'disabled data-disabled=""' : ''}><span class="a63-MediaTile-media" data-slot="media-tile-media"><img alt=""><span aria-hidden="true" class="a63-MediaTile-check" data-slot="media-tile-check">${svg}</span></span><span class="a63-MediaTile-caption" data-slot="media-tile-caption"><span class="a63-MediaTile-label" data-slot="media-tile-label">Harbour at dusk</span><span class="a63-MediaTile-description" data-slot="media-tile-description">2:14</span></span></button>${corner}${actions}</div></div>`
    },
    parts: [
      ['.a63-MediaTile', null],
      ['.a63-MediaTile-button', null],
      ['.a63-MediaTile-media', null],
      ['.a63-MediaTile-media > img', null],
      ['.a63-MediaTile-check', null],
      ['.a63-MediaTile-check > svg', null],
      ['.a63-MediaTile-caption', null],
      ['.a63-MediaTile-label', null],
      ['.a63-MediaTile-description', null],
      ['.a63-MediaTile-corner', null],
      ['.a63-MediaTile-actions', null],
    ],
    target: '[data-compare-target]',
    forced: { hover: ['hover'], 'focus-visible': ['focus', 'focus-visible'] },
    /** Both sizes and tones, at rest, under a pointer, focused, pressed, muted and disabled, with and without the corner and actions; in every look. */
    cases(lists) {
      const list = []
      for (const size of lists.sizes)
        for (const tone of lists.tones)
          for (const pressed of [false, true])
            for (const [state, muted, disabled] of [
              ['rest', false, false],
              ['hover', false, false],
              ['focus-visible', false, false],
              ['rest', true, false],
              ['rest', false, true],
              ['hover', false, true],
            ])
              list.push({ size, tone, pressed, muted, disabled, state, extras: pressed })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  spot: {
    contract: 'packages/ui-foundation/contracts/components/spot.json',
    markup({ composition, aspect, plate, hue }) {
      const shapes = [1, 2, 3, 4]
        .map(
          n =>
            `<div class="a63-Spot-shape" data-hue="${hue}" data-shape="${n}" data-slot="spot-shape"></div>`
        )
        .join('')
      return `<div style="width:320px"><div class="a63-Spot" data-aspect="${aspect}" data-composition="${composition}" data-plate="${plate}" data-slot="spot"><div aria-hidden="true" class="a63-Spot-shapes">${shapes}</div><div class="a63-Spot-mark" data-slot="spot-mark"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></div></div></div>`
    },
    parts: [
      ['.a63-Spot', null],
      ['.a63-Spot-shapes', null],
      ...[1, 2, 3, 4].map(n => [`.a63-Spot-shape[data-shape='${n}']`, null]),
      ['.a63-Spot-mark', null],
      ['.a63-Spot-mark > svg', null],
    ],
    forced: {},
    /** Every composition, aspect and plate in two hues, and every hue once; in light and dark. */
    cases(lists) {
      const list = []
      for (const composition of lists.compositions)
        for (const aspect of lists.aspects)
          for (const plate of lists.plates)
            for (const hue of ['blue', 'rose']) list.push({ composition, aspect, plate, hue })
      for (const hue of lists.hues)
        list.push({ composition: 'orbit', aspect: 'square', plate: 'muted', hue })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, state: 'rest', ...look })
      return out
    },
  },

  table: {
    contract: 'packages/ui-foundation/contracts/components/table.json',
    markup({ size, variant, tone, framed, state, caller }) {
      // A caller's own class on a part, in the components layer the recipes share (MDX's prose
      // table), must still override the part's look, so each part's rule keeps the weight of one
      // class.
      const own = part => (caller ? ` caller-${part}` : '')
      const callerSheet = caller
        ? '<style>@layer components{.caller-table{font-size:1rem}.caller-row{border-bottom:2px dashed red}.caller-row:hover{background-color:teal}.caller-head{height:3rem;padding-inline:1rem;font-weight:700;color:red}.caller-cell{padding:.25rem;color:blue}.caller-footer{background-color:yellow}.caller-caption{color:green;margin-block-start:0}}</style>'
        : ''
      const hovered = state === 'hover' ? 'data-compare-target=""' : ''
      const table = `<div class="a63-Table-container" data-slot="table-container" data-size="${size}" data-variant="${variant}" data-tone="${tone}"><table class="a63-Table${own('table')}" data-slot="table"><caption class="a63-Table-caption${own('caption')}" data-slot="table-caption">Invoices</caption><thead class="a63-Table-header" data-slot="table-header"><tr class="a63-Table-row${own('row')}" data-slot="table-row"><th class="a63-Table-head${own('head')}" data-slot="table-head" data-sticky="start">Invoice</th><th class="a63-Table-head${own('head')}" data-slot="table-head" data-wrap="">Description</th><th class="a63-Table-head${own('head')}" data-slot="table-head" data-align="end">Amount</th><th class="a63-Table-head${own('head')}" data-slot="table-head"><span role="checkbox" aria-checked="false" aria-label="All"></span></th></tr></thead><tbody class="a63-Table-body" data-slot="table-body"><tr class="a63-Table-row${own('row')}" data-slot="table-row" ${hovered}><td class="a63-Table-cell${own('cell')}" data-slot="table-cell" data-sticky="start" data-emphasis="strong">INV001</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell" data-wrap="">Annual subscription with support</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell" data-align="end">$250.00</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell"><span role="checkbox" aria-checked="false" aria-label="Row"></span></td></tr><tr class="a63-Table-row${own('row')}" data-slot="table-row" data-state="selected"><td class="a63-Table-cell${own('cell')}" data-slot="table-cell" data-sticky="start">INV002</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell" data-emphasis="muted">Pending</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell" data-align="end">$150.00</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell"></td></tr><tr class="a63-Table-row${own('row')}" data-slot="table-row"><td class="a63-Table-cell${own('cell')}" data-slot="table-cell">INV003</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell">Paid</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell" data-align="end">$350.00</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell"></td></tr></tbody><tfoot class="a63-Table-footer${own('footer')}" data-slot="table-footer"><tr class="a63-Table-row${own('row')}" data-slot="table-row"><td class="a63-Table-cell${own('cell')}" data-slot="table-cell">Total</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell"></td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell" data-align="end">$750.00</td><td class="a63-Table-cell${own('cell')}" data-slot="table-cell"></td></tr></tfoot></table></div>`
      return `${callerSheet}<div style="width:420px">${framed ? `<div data-slot="frame">${table}</div>` : table}</div>`
    },
    parts: [
      ['.a63-Table-container', null],
      ['.a63-Table', null],
      ['.a63-Table-caption', null],
      ['.a63-Table-header .a63-Table-row', null],
      ['.a63-Table-header .a63-Table-head', null],
      ['.a63-Table-header .a63-Table-head[data-wrap]', null],
      ['.a63-Table-header .a63-Table-head[data-align]', null],
      ['.a63-Table-header .a63-Table-head:last-child', null],
      ['.a63-Table-body .a63-Table-row:nth-child(1)', null],
      ['.a63-Table-body .a63-Table-row:nth-child(1) > .a63-Table-cell:nth-child(1)', null],
      ['.a63-Table-body .a63-Table-row:nth-child(1) > .a63-Table-cell:nth-child(2)', null],
      ['.a63-Table-body .a63-Table-row:nth-child(1) > .a63-Table-cell:nth-child(4)', null],
      ['.a63-Table-body .a63-Table-row:nth-child(2)', null],
      ['.a63-Table-body .a63-Table-row:nth-child(2) > .a63-Table-cell:nth-child(1)', null],
      ['.a63-Table-body .a63-Table-row:nth-child(2) > .a63-Table-cell:nth-child(2)', null],
      ['.a63-Table-body .a63-Table-row:nth-child(3)', null],
      ['.a63-Table-body .a63-Table-row:nth-child(3) > .a63-Table-cell:nth-child(3)', null],
      ['.a63-Table-footer', null],
      ['.a63-Table-footer .a63-Table-row', null],
      ['.a63-Table-footer .a63-Table-cell', null],
    ],
    target: '[data-compare-target]',
    forced: { hover: ['hover'] },
    /** Every size, variant and tone, at rest and with a body row under the pointer, bare and in a Frame, with and without a caller's own classes on the parts; in every look. */
    cases(lists) {
      const values = list => (Array.isArray(list) ? list : list.values)
      const list = []
      for (const size of values(lists.sizes))
        for (const variant of values(lists.variants))
          for (const tone of values(lists.tones))
            for (const framed of [false, true])
              for (const state of ['rest', 'hover'])
                for (const caller of [false, true])
                  list.push({ size, variant, tone, framed, state, caller })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  chart: {
    contract: 'packages/ui-foundation/contracts/components/chart.json',
    markup({ size, layout, state, caller }) {
      const c = caller ? ' caller-part' : ''
      const sheet = caller
        ? '<style>@layer components{.caller-part{color:red;background-color:teal;font-size:20px;border-color:lime;fill:teal;stroke:lime;stroke-width:5;height:40px}}</style>'
        : ''
      const target = state === 'focus-visible' ? ' data-compare-target=""' : ''
      const stacked = layout === 'stacked' ? ' data-stacked="true"' : ''
      const swatch = n =>
        `<svg aria-hidden="true" class="a63-Chart-swatch" data-color="${n}" viewBox="0 0 12 12"><line class="a63-Chart-line${c}" x1="0" x2="12" y1="6" y2="6"></line></svg>`
      const legend = `<ul class="a63-Chart-legend${c}" data-slot="chart-legend"><li class="a63-Chart-legend-item">${swatch(1)}Alpha</li><li class="a63-Chart-legend-item">${swatch(2)}Beta</li></ul>`
      const yAxis = `<div aria-hidden="true" class="a63-Chart-y-axis${c}" data-slot="chart-y-axis"><span class="a63-Chart-tick">10</span><span class="a63-Chart-tick">0</span></div>`
      const seriesG = n =>
        `<g class="a63-Chart-series" data-color="${n}"><rect class="a63-Chart-bar${c}" x="10" y="20" width="10" height="80"></rect><path class="a63-Chart-area${c}" d="M0 100 L0 50 L100 40 L100 100 Z"></path><path class="a63-Chart-line${c}" d="M0 50 L100 40"></path></g>`
      const marks = `<svg aria-hidden="true" class="a63-Chart-marks" preserveAspectRatio="none" viewBox="0 0 100 100"><line class="a63-Chart-grid${c}" x1="0" x2="100" y1="50" y2="50"></line><line class="a63-Chart-baseline${c}" x1="0" x2="100" y1="100" y2="100"></line><rect class="a63-Chart-band${c}" x="0" y="0" width="20" height="100"></rect><line class="a63-Chart-guide${c}" x1="10" x2="10" y1="0" y2="100"></line>${seriesG(1)}${seriesG(2)}</svg>`
      const dot = n =>
        `<span class="a63-Chart-dot${c}" data-color="${n}" style="inset-inline-start:10%;inset-block-start:50%"></span>`
      const tooltip = `<div class="a63-Chart-tooltip${c}" role="presentation"><div class="a63-Chart-tooltip-title${c}">Mon</div><div class="a63-Chart-tooltip-row"><svg aria-hidden="true" class="a63-Chart-swatch" data-color="1" viewBox="0 0 12 12"><rect class="a63-Chart-bar" height="10" width="10" x="1" y="1"></rect></svg><span class="a63-Chart-tooltip-label${c}">Alpha</span><span class="a63-Chart-tooltip-value${c}">10</span></div></div>`
      const plot = `<div aria-label="Chart" class="a63-Chart-plot${c}" role="img" tabindex="0"${target}>${marks}${dot(1)}${dot(2)}${tooltip}<p class="a63-Chart-empty${c}" data-slot="chart-empty">No data</p></div>`
      const xAxis = `<div aria-hidden="true" class="a63-Chart-x-axis${c}" data-slot="chart-x-axis"><span class="a63-Chart-category">Mon</span><span class="a63-Chart-category">Tue</span></div>`
      return `${sheet}<figure class="a63-Chart${c}" data-layout="${layout}" data-size="${size}" data-slot="chart"${stacked} style="width:480px">${legend}<div class="a63-Chart-frame">${yAxis}${plot}</div>${xAxis}</figure>`
    },
    parts: [
      ['.a63-Chart', null],
      ['.a63-Chart-legend', null],
      ['.a63-Chart-legend .a63-Chart-swatch', null],
      ['.a63-Chart-legend .a63-Chart-line', null],
      ['.a63-Chart-y-axis', null],
      ['.a63-Chart-tick', null],
      ['.a63-Chart-plot', null],
      ['.a63-Chart-grid', null],
      ['.a63-Chart-baseline', null],
      ['.a63-Chart-band', null],
      ['.a63-Chart-guide', null],
      ['.a63-Chart-marks [data-color="1"] .a63-Chart-bar', null],
      ['.a63-Chart-marks [data-color="2"] .a63-Chart-bar', null],
      ['.a63-Chart-marks [data-color="2"] .a63-Chart-area', null],
      ['.a63-Chart-marks [data-color="2"] .a63-Chart-line', null],
      ['.a63-Chart-dot[data-color="2"]', null],
      ['.a63-Chart-tooltip', null],
      ['.a63-Chart-tooltip-title', null],
      ['.a63-Chart-tooltip .a63-Chart-bar', null],
      ['.a63-Chart-tooltip-label', null],
      ['.a63-Chart-tooltip-value', null],
      ['.a63-Chart-empty', null],
      ['.a63-Chart-x-axis', null],
    ],
    target: '[data-compare-target]',
    forced: {
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Every size and layout, at rest and with the plot focused, with and without a caller's own classes on the parts; in every look. */
    cases(lists) {
      const values = list => (Array.isArray(list) ? list : list.values)
      const list = []
      for (const size of values(lists.sizes))
        for (const layout of values(lists.layouts))
          for (const state of ['rest', 'focus-visible'])
            for (const caller of [false, true]) list.push({ size, layout, state, caller })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  'scrollable-list': {
    contract: 'packages/ui-foundation/contracts/components/scrollable-list.json',
    markup({ state, caller }) {
      const c = caller ? ' caller-part' : ''
      const sheet = caller
        ? '<style>@layer components{.caller-part{opacity:0.5;border-radius:0;box-shadow:none;cursor:crosshair;background-color:teal;border-color:lime}}</style>'
        : ''
      const target = state === 'hover' ? ' data-compare-target=""' : ''
      const control = (side, visible) =>
        `<div class="a63-ScrollableList-control${c}" data-side="${side}" data-slot="scrollable-list-control"${visible ? ' data-visible=""' : ''}><button type="button" aria-label="Scroll ${side}" class="a63-Button a63-ScrollableList-controlButton${c}" data-button="" data-shape="default" data-size="icon-lg" data-slot="button" data-tone="neutral" data-variant="secondary"${side === 'end' ? target : ''}><span class="a63-Button-label" data-slot="button-label"><svg class="a63-ScrollableList-controlIcon" viewBox="0 0 24 24" width="24" height="24"></svg></span></button></div>`
      const items = Array.from(
        { length: 12 },
        (_, i) => `<span style="display:inline-block;width:80px;height:32px">Item ${i}</span>`
      ).join('')
      const draggable = state !== 'plain'
      const disabled = state === 'disabled'
      const dragging = state === 'dragging' ? ' data-dragging="true"' : ''
      const start = state === 'can-scroll-start' || state === 'both'
      const end = state !== 'rest' && state !== 'plain' && state !== 'disabled'
      return `${sheet}<div class="a63-ScrollableList" data-slot="scrollable-list"${draggable ? ' data-draggable=""' : ''}${disabled ? ' data-disabled=""' : ''} style="width:320px"><div class="a63-ScrollableList-frame" data-slot="scrollable-list-frame"><div class="a63-ScrollArea" data-slot="scroll-area"><div data-slot="scroll-area-viewport" class="a63-ScrollArea-viewport${c}"${dragging}><div class="a63-ScrollableList-content" data-slot="scrollable-list-content">${items}</div></div></div>${disabled ? '' : control('start', start) + control('end', end)}</div></div>`
    },
    parts: [
      ['.a63-ScrollableList', null],
      ['.a63-ScrollableList-frame', null],
      ['[data-slot=scroll-area-viewport]', null],
      ['.a63-ScrollableList-content', null],
      ['.a63-ScrollableList-control[data-side=start]', null],
      ['.a63-ScrollableList-control[data-side=end]', null],
      ['.a63-ScrollableList-control[data-side=start] .a63-Button', null],
      ['.a63-ScrollableList-control[data-side=end] .a63-Button', null],
      ['.a63-ScrollableList-controlIcon', null],
    ],
    target: '[data-compare-target]',
    forced: { hover: ['hover'] },
    /** At rest; showing the start, the end or both controls; with the end chip under the pointer; dragging; disabled; and a list that does not drag; with and without a caller's own classes; in every look. */
    cases() {
      const list = []
      for (const state of [
        'rest',
        'plain',
        'can-scroll-start',
        'can-scroll-end',
        'both',
        'hover',
        'dragging',
        'disabled',
      ])
        for (const caller of [false, true]) list.push({ state, caller })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  'button-group': {
    contract: 'packages/ui-foundation/contracts/components/button-group.json',
    markup({ size, orientation, variant, state, caller }) {
      const c = caller ? ' caller-part' : ''
      const sheet = caller
        ? '<style>@layer components{.caller-part{color:red;background-color:teal;border-color:lime;border-radius:0;box-shadow:none;outline-color:orange;font-size:20px}}</style>'
        : ''
      const icon = size.startsWith('icon')
      const label = t =>
        icon
          ? '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"></svg>'
          : `<span class="a63-Button-text" data-slot="button-text">${t}</span>`
      const button = (v, t, extra = '') =>
        `<button type="button" class="a63-Button${c}" data-button="" data-shape="default" data-size="${size}" data-slot="button" data-tone="neutral" data-variant="${v}"${extra}><span class="a63-Button-label" data-slot="button-label">${label(t)}</span></button>`
      const target = ' data-compare-target=""'
      const pressed = state === 'pressed' ? ' data-pressed="" aria-pressed="true"' : ''
      const disabled = state === 'disabled-hover' ? ' disabled data-disabled=""' : ''
      const first = button(variant, 'One', `${state === 'rest' ? '' : target}${pressed}${disabled}`)
      const sep = `<div class="a63-ButtonGroup-separator${c}" data-orientation="${orientation === 'horizontal' ? 'vertical' : 'horizontal'}" data-slot="button-group-separator" role="separator"></div>`
      const text = `<div class="a63-ButtonGroup-text${c}" data-slot="button-group-text"><svg viewBox="0 0 16 16"></svg>Unit</div>`
      const input = `<input class="a63-Input" data-slot="input-control" value="12">`
      return `${sheet}<div class="a63-ButtonGroup${c}" data-orientation="${orientation}" data-size="${size}" data-slot="button-group" role="group" aria-label="Group">${first}${button('outline', 'Two')}${button('default', 'Three')}${sep}${button('primary', 'Four')}${text}${input}</div>`
    },
    parts: [
      ['.a63-ButtonGroup', null],
      ['.a63-ButtonGroup > :nth-child(1)', null],
      ['.a63-ButtonGroup > :nth-child(1) [data-slot=button-label]', null],
      ['.a63-ButtonGroup > :nth-child(2)', null],
      ['.a63-ButtonGroup > :nth-child(3)', null],
      ['.a63-ButtonGroup-separator', null],
      ['.a63-ButtonGroup > :nth-child(5)', null],
      ['.a63-ButtonGroup-text', null],
      ['.a63-ButtonGroup > [data-slot=input-control]', null],
    ],
    target: '[data-compare-target]',
    forced: {
      hover: ['hover'],
      'disabled-hover': ['hover'],
      active: ['active'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Five sizes, both orientations, the first member quiet (ghost, outline) or loud (default, primary), at rest, hovered (enabled and disabled), pressed down, toggled on and focused, with and without a caller's own classes; in two looks. */
    cases(lists) {
      const values = list => (Array.isArray(list) ? list : list.values)
      // Two quiet variants and two loud ones; five sizes across the text and icon ramps and every height step.
      const variants = ['ghost', 'outline', 'default', 'primary']
      const sizes = ['xs', 'md', 'xl', 'icon-sm', 'icon-lg']
      const list = []
      for (const size of sizes)
        for (const orientation of values(lists.orientations))
          for (const variant of variants)
            for (const state of [
              'rest',
              'hover',
              'disabled-hover',
              'active',
              'pressed',
              'focus-visible',
            ])
              for (const caller of [false, true])
                list.push({ size, orientation, variant, state, caller })
      const looks = [
        { theme: THEMES[0], mode: 'light', brand: 'blue' },
        { theme: THEMES[THEMES.length - 1], mode: 'dark', brand: 'blue' },
      ]
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  'connected-panel': {
    contract: 'packages/ui-foundation/contracts/components/connected-panel.json',
    markup({ variant, open, state, caller }) {
      const own = caller ? ' caller-part' : ''
      const sheet = caller
        ? '<style>@layer components{.caller-part{color:red;background-color:teal;font-size:20px;border-color:lime}}</style>'
        : ''
      const target = state === 'rest' ? '' : ' data-compare-target=""'
      const disabled = state === 'disabled-hover' ? ' disabled' : ''
      const root = `class="a63-ConnectedPanel${caller ? ' caller-part' : ''}"${open ? ' data-open=""' : ''} data-slot="connected-panel" data-state="${open ? 'open' : 'closed'}" data-variant="${variant}" style="--connected-panel-collapsed-radius: var(--radius-lg); --connected-panel-expanded-radius: var(--radius-md); border-radius: var(--connected-panel-${open ? 'expanded' : 'collapsed'}-radius); width: ${open ? 320 : 192}px;${variant === 'button-group' ? ` padding: ${open ? 'var(--a63-space-1)' : '0px'};` : ''}"`
      const icon = `<span aria-hidden="true" class="a63-ConnectedPanel-trigger-icon${own}" data-slot="connected-panel-trigger-icon"><svg viewBox="0 0 16 16" width="16" height="16"></svg></span>`
      const text = `<span class="a63-ConnectedPanel-trigger-text" data-slot="connected-panel-trigger-text"><span class="a63-ConnectedPanel-trigger-text-inner"><span class="a63-ConnectedPanel-trigger-label${own}" data-slot="connected-panel-trigger-label">Layers</span><span class="a63-ConnectedPanel-trigger-sep">/</span><span class="a63-ConnectedPanel-trigger-summary" data-slot="connected-panel-trigger-summary">Three</span></span></span>`
      const chevron = `<span aria-hidden="true" class="a63-ConnectedPanel-trigger-chevron${own}" data-slot="connected-panel-trigger-chevron"><svg viewBox="0 0 16 16" width="16" height="16"></svg></span>`
      const trigger = `<button type="button" class="a63-Button a63-ConnectedPanel-trigger${own}" data-button="" data-shape="default" data-size="md" data-slot="button" data-tone="neutral" data-trigger-slot="connected-panel-trigger" data-variant="ghost" aria-expanded="${open}"${target}${disabled}><span class="a63-Button-label" data-slot="button-label">${icon}${text}${variant === 'default' ? chevron : ''}</span></button>`
      const head =
        variant === 'default'
          ? trigger
          : `<div class="a63-ButtonGroup" data-orientation="horizontal" data-size="sm" data-slot="button-group" role="group" aria-label="Panel">${trigger}<button type="button" class="a63-Button" data-button="" data-shape="default" data-size="sm" data-slot="button" data-tone="neutral" data-variant="outline" aria-label="More"><span class="a63-Button-label" data-slot="button-label"><span class="a63-Button-text" data-slot="button-text">More</span></span></button></div>`
      const header =
        variant === 'default'
          ? `<div class="a63-ConnectedPanel-header${own}" data-slot="connected-panel-header"><div class="a63-ConnectedPanel-title${own}" data-slot="connected-panel-title">Title</div><div class="a63-ConnectedPanel-description${own}" data-slot="connected-panel-description">Description</div></div>`
          : ''
      const footer =
        variant === 'default'
          ? `<div class="a63-ConnectedPanel-footer${own}" data-slot="connected-panel-footer"><button type="button" class="a63-Button" data-button="" data-shape="default" data-size="sm" data-slot="button" data-tone="neutral" data-variant="default"><span class="a63-Button-label" data-slot="button-label"><span class="a63-Button-text" data-slot="button-text">OK</span></span></button></div>`
          : ''
      const content = open
        ? `<div class="a63-ConnectedPanel-content${own}" data-slot="connected-panel-content" data-state="open"><div class="a63-ConnectedPanel-content-clip" data-slot="connected-panel-content-clip"><div class="a63-ConnectedPanel-content-inner" data-align="start" data-slot="connected-panel-content-inner">${header}<div class="a63-ConnectedPanel-body${own}" data-slot="connected-panel-body">Body</div>${footer}</div></div></div>`
        : ''
      return `${sheet}<div ${root}>${head}${content}</div>`
    },
    parts: [
      ['.a63-ConnectedPanel', null],
      ['.a63-ConnectedPanel-trigger', null],
      ['.a63-ConnectedPanel-trigger [data-slot=button-label]', null],
      ['.a63-ConnectedPanel-trigger-icon', null],
      ['.a63-ConnectedPanel-trigger-text', null],
      ['.a63-ConnectedPanel-trigger-label', null],
      ['.a63-ConnectedPanel-trigger-sep', null],
      ['.a63-ConnectedPanel-trigger-summary', null],
      ['.a63-ConnectedPanel-trigger-chevron', null],
      ['.a63-ButtonGroup', null],
      ['.a63-ButtonGroup > .a63-Button:last-child', null],
      ['.a63-ConnectedPanel-content', null],
      ['.a63-ConnectedPanel-content-inner', null],
      ['.a63-ConnectedPanel-header', null],
      ['.a63-ConnectedPanel-title', null],
      ['.a63-ConnectedPanel-description', null],
      ['.a63-ConnectedPanel-body', null],
      ['.a63-ConnectedPanel-footer', null],
    ],
    target: '[data-compare-target]',
    forced: {
      hover: ['hover'],
      'disabled-hover': ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Both variants, closed and open, at rest, with the trigger under the pointer (enabled and disabled) and focused, with and without a caller's own classes on the parts; in every look. */
    cases(lists) {
      const values = list => (Array.isArray(list) ? list : list.values)
      const list = []
      for (const variant of values(lists.variants))
        for (const open of [false, true])
          for (const state of ['rest', 'hover', 'disabled-hover', 'focus-visible'])
            for (const caller of [false, true]) list.push({ variant, open, state, caller })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  prose: {
    contract: 'packages/ui-foundation/contracts/components/prose.json',
    markup({ size, state, caller }) {
      const t = el =>
        ((state === 'hover' || state === 'focus-visible') && el === 'a') ||
        (state === 'scroll-focus' && el === 'pre')
          ? ' data-compare-target=""'
          : ''
      const c = caller ? ' class="caller-part"' : ''
      const sheet = caller
        ? '<style>@layer components{.caller-part{color:red;background-color:teal;font-weight:300;border-color:lime;border-radius:0;line-height:3}}</style>'
        : ''
      return `${sheet}<div class="a63-Prose" data-slot="prose" data-size="${size}" style="width:480px"><h1${c}>One</h1><h2>Two</h2><h3>Three</h3><h4>Four</h4><h5>Five</h5><h6${c}>Six</h6><p><strong${c}>Strong</strong> <del${c}>deleted</del> <a href="#x"${c}${t('a')}>link</a> <code${c}>code</code> <kbd${c}>K</kbd></p><pre data-prose-scroll="" tabindex="0"${c}${t('pre')}><code>const a = 1</code></pre><ul><li><input type="checkbox"${c}>Task</li><li${c}>Item<ul><li>Nested</li></ul></li></ul><ol><li>First</li></ol><dl><dt${c}>Term</dt><dd${c}>Detail</dd></dl><blockquote${c}><p>Quote</p></blockquote><hr${c}><p>After</p><table${c}><thead><tr><th${c}>Head</th><th>Two</th></tr></thead><tbody><tr><td${c}>Cell</td><td><code>x</code></td></tr><tr><td>Last</td><td>Row</td></tr></tbody></table><figure><img alt="" width="8" height="8" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="${c}><figcaption${c}>Caption</figcaption></figure></div>`
    },
    parts: [
      ['.a63-Prose', null],
      ['h1', null],
      ['h2', null],
      ['h3', null],
      ['h4', null],
      ['h5', null],
      ['h6', null],
      ['h2 + *', null],
      ['strong', null],
      ['del', null],
      ['a', null],
      ['p > code', null],
      ['kbd', null],
      ['pre', null],
      ['pre code', null],
      ['ul', null],
      ['ul li:first-child input', null],
      ['ul > li:nth-child(2)', null],
      ['ul > li:nth-child(2)', '::marker'],
      ['ul ul li', '::marker'],
      ['ol li', '::marker'],
      ['dt', null],
      ['dd', null],
      ['blockquote', null],
      ['hr', null],
      ['hr + p', null],
      ['table', null],
      ['th', null],
      ['tbody tr:first-child td', null],
      ['tbody tr:first-child td code', null],
      ['tbody tr:last-child td', null],
      ['img', null],
      ['figcaption', null],
    ],
    target: '[data-compare-target]',
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
      'scroll-focus': ['focus', 'focus-visible'],
    },
    /** Every size, at rest, with the link under the pointer and focused and the code block focused, with and without a caller's own classes on the elements; in every look. */
    cases(lists) {
      const values = list => (Array.isArray(list) ? list : list.values)
      const list = []
      for (const size of values(lists.sizes))
        for (const state of ['rest', 'hover', 'focus-visible', 'scroll-focus'])
          for (const caller of [false, true]) list.push({ size, state, caller })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  sidebar: {
    contract: 'packages/ui-foundation/contracts/components/sidebar.json',
    markup({
      variant,
      side,
      collapsed,
      collapsible,
      staticVariant,
      row,
      current,
      disabled,
      open,
      on,
      dir,
    }) {
      const mark = which => (on === which ? ' data-target=""' : '')
      const state = collapsed ? 'collapsed' : 'expanded'
      const flags = `${current ? ' data-active="true"' : ''}${disabled ? ' aria-disabled="true"' : ''}`
      const dirAttribute = dir ? ` dir="${dir}"` : ''
      const icon =
        '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="8"/></svg>'
      return `<div${dirAttribute} style="position:relative;transform:translateZ(0);block-size:560px;inline-size:100%;overflow:hidden"><div class="a63-Sidebar-wrapper" data-slot="sidebar-wrapper" style="--sidebar-width:16rem;--sidebar-width-icon:3rem;min-height:560px"><div class="a63-Sidebar-root" data-slot="sidebar" data-variant="${variant}" data-side="${side}" data-state="${state}" data-collapsible="${collapsed ? collapsible : ''}"><div class="a63-Sidebar-gap" data-slot="sidebar-gap"></div><div class="a63-Sidebar-container" data-slot="sidebar-container" data-side="${side}"><div class="a63-Sidebar-inner" data-sidebar="sidebar" data-slot="sidebar-inner"><div class="a63-Sidebar-header" data-slot="sidebar-header"><input class="a63-Sidebar-input" data-slot="sidebar-input"></div><div class="a63-Sidebar-separator" data-slot="sidebar-separator"></div><div class="a63-Sidebar-content" data-slot="sidebar-content"><div class="a63-Sidebar-group" data-slot="sidebar-group"><div class="a63-Sidebar-group-label" data-slot="sidebar-group-label" tabindex="0"${mark('group-label')}>${icon}Projects</div><button type="button" class="a63-Sidebar-group-action" data-slot="sidebar-group-action"${mark('group-action')}>${icon}</button><ul class="a63-Sidebar-menu" data-slot="sidebar-menu"><li class="a63-Sidebar-menu-item" data-slot="sidebar-menu-item"><button type="button" class="a63-Sidebar-menu-button" data-slot="sidebar-menu-button" data-sidebar="menu-button" data-variant="${row.variant}" data-size="${row.size}" data-tone="${row.tone}"${flags}${open ? ' data-open=""' : ''}${mark('menu-button')}>${icon}<span>Inbox</span></button><button type="button" class="a63-Sidebar-menu-action" data-slot="sidebar-menu-action" data-sidebar="menu-action"${mark('menu-action')}>${icon}</button><div class="a63-Sidebar-menu-badge" data-slot="sidebar-menu-badge">24</div></li><li class="a63-Sidebar-menu-item" data-slot="sidebar-menu-item"><div class="a63-Sidebar-menu-row" data-slot="sidebar-menu-row" data-size="${row.size}">${icon}<span>Archive</span></div></li><li class="a63-Sidebar-menu-item" data-slot="sidebar-menu-item"><ul class="a63-Sidebar-menu-sub" data-slot="sidebar-menu-sub"><li class="a63-Sidebar-menu-sub-item" data-slot="sidebar-menu-sub-item"><a class="a63-Sidebar-menu-sub-button" data-slot="sidebar-menu-sub-button" href="#drafts" data-size="${row.subSize}" data-tone="${row.tone}"${flags}${mark('menu-sub-button')}>${icon}<span>Drafts</span></a></li></ul></li></ul></div></div><div class="a63-Sidebar-footer" data-slot="sidebar-footer"></div></div></div></div><main class="a63-Sidebar-inset" data-slot="sidebar-inset"><p>Content</p></main></div><div class="a63-Sidebar a63-Sidebar--static" data-slot="sidebar" data-collapsible="none" data-side="${side}" data-state="expanded" data-variant="${staticVariant}" style="--sidebar-width:16rem">Static</div></div>`
    },
    parts: [
      ['.a63-Sidebar-root', null],
      ['.a63-Sidebar-gap', null],
      ['.a63-Sidebar-container', null],
      ['.a63-Sidebar-inner', null],
      ['.a63-Sidebar-header', null],
      ['.a63-Sidebar-input', null],
      ['.a63-Sidebar-separator', null],
      ['.a63-Sidebar-group', null],
      ['.a63-Sidebar-group-label', null],
      ['.a63-Sidebar-group-action', null],
      ['.a63-Sidebar-menu-button', null],
      ['.a63-Sidebar-menu-action', null],
      ['.a63-Sidebar-menu-badge', null],
      ['.a63-Sidebar-menu-row', null],
      ['.a63-Sidebar-menu-sub', null],
      ['.a63-Sidebar-menu-sub-button', null],
      ['.a63-Sidebar-inset', null],
      ['.a63-Sidebar--static', null],
    ],
    forced: {
      hover: ['hover'],
      pressed: ['active'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    target: '[data-target]',
    /**
     * Every variant and side, expanded and collapsed to icons or off the canvas, at a phone, each
     * side of each viewport step and wide; every static variant; every row variant, size and tone
     * at rest, current, disabled and open, and hovered, pressed and focused on the row, the nested
     * row and each action; right to left; in three looks, every look at rest; under reduced motion
     * and forced colours.
     */
    cases(lists) {
      const row = { variant: 'default', size: 'md', subSize: 'md', tone: 'neutral' }
      const base = {
        variant: 'sidebar',
        side: 'left',
        collapsed: false,
        collapsible: 'offcanvas',
        staticVariant: 'sidebar',
        row,
        current: false,
        disabled: false,
        open: false,
        on: null,
        dir: null,
        media: null,
        state: 'rest',
      }
      const list = []
      for (const media of VIEWPORTS)
        for (const variant of lists.variants)
          for (const side of lists.sides) {
            list.push({ ...base, variant, side, media })
            for (const collapsible of ['offcanvas', 'icon'])
              list.push({ ...base, variant, side, media, collapsed: true, collapsible })
          }
      for (const staticVariant of lists.variants) list.push({ ...base, staticVariant })
      for (const variant of lists.menuButtonVariants)
        for (const size of ['sm', 'md', 'lg'])
          for (const tone of lists.menuButtonTones) {
            const r = { variant, size, subSize: size === 'sm' ? 'sm' : 'md', tone }
            for (const flags of [
              {},
              { current: true },
              { disabled: true },
              { open: true },
              { current: true, open: true },
            ])
              list.push({ ...base, row: r, ...flags })
            for (const on of ['menu-button', 'menu-sub-button'])
              for (const state of ['hover', 'pressed', 'focus-visible'])
                for (const current of [false, true])
                  list.push({ ...base, row: r, on, current, state })
          }
      for (const on of ['group-action', 'menu-action', 'group-label'])
        for (const state of on === 'group-label' ? ['focus-visible'] : ['hover', 'focus-visible'])
          list.push({ ...base, on, state })
      list.push({ ...base, dir: 'rtl', current: true })
      list.push({ ...base, dir: 'rtl', variant: 'floating', side: 'right', media: 'md' })
      for (const media of ['reduced-motion', 'forced-colors'])
        list.push({ ...base, current: true, media })
      const looks = [
        { theme: 'default', mode: 'light', brand: 'blue' },
        { theme: 'default', mode: 'dark', brand: 'blue' },
        { theme: 'modern', mode: 'dark', brand: 'blue' },
      ]
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      for (const theme of THEMES)
        for (const mode of MODES)
          for (const variant of lists.variants)
            out.push({ ...base, variant, current: true, theme, mode, brand: 'blue' })
      return out
    },
  },

  'sidebar-nav-tree': {
    contract: 'packages/ui-foundation/contracts/components/sidebar-nav-tree.json',
    markup({ tone, state, caller }) {
      const t = part =>
        state !== 'rest' && part === (state === 'hover' ? 'item' : 'toggle')
          ? 'data-compare-target=""'
          : ''
      const own = caller ? ' caller-part' : ''
      const sheet = caller
        ? '<style>@layer components{.caller-part{color:red;background-color:teal;font-size:20px;border-radius:0}}</style>'
        : ''
      const item = (label, active, extra = '') =>
        `<li class="a63-Sidebar-menu-item" data-slot="sidebar-menu-item"><a href="#x" class="a63-Sidebar-menu-button a63-SidebarNavTree-item${own}${extra}" data-slot="sidebar-menu-button" data-sidebar="menu-button" data-size="sm" data-tone="${tone}" data-active="${active}" ${label === 'Hovered' ? t('item') : ''}><span>${label}</span></a></li>`
      return `${sheet}<div class="a63-Sidebar-wrapper" style="width:260px"><div class="a63-Sidebar-group a63-SidebarNavTree" data-slot="sidebar-group"><div class="a63-Sidebar-group-label a63-SidebarNavTree-group-label${own}" data-slot="sidebar-group-label">Guides</div><div class="a63-SidebarNavTree-group-content"><ul class="a63-Sidebar-menu a63-SidebarNavTree-list" data-slot="sidebar-menu">${item('Hovered', false)}${item('Current', true)}${item('Other', false)}<li class="a63-Sidebar-menu-item" data-slot="sidebar-menu-item"><div class="a63-SidebarNavTree-row"><a href="#y" class="a63-Sidebar-menu-button a63-SidebarNavTree-item a63-SidebarNavTree-row-item${own}" data-slot="sidebar-menu-button" data-size="sm" data-tone="${tone}" data-active="true"><span>Section</span></a><button type="button" class="a63-SidebarNavTree-toggle${own}" aria-label="Expand" ${t('toggle')}><svg class="a63-SidebarNavTree-chevron a63-SidebarNavTree-chevron--open" viewBox="0 0 24 24"></svg></button></div><ul class="a63-Sidebar-menu-sub a63-SidebarNavTree-sub-list${own}" data-slot="sidebar-menu-sub"><li class="a63-Sidebar-menu-sub-item"><a href="#z" class="a63-Sidebar-menu-sub-button a63-SidebarNavTree-item" data-slot="sidebar-menu-sub-button" data-size="sm" data-tone="${tone}" data-active="false"><span>Child</span></a></li></ul></li></ul></div></div></div>`
    },
    parts: [
      ['.a63-SidebarNavTree-group-label', null],
      ['.a63-SidebarNavTree-list > li:nth-child(1) .a63-SidebarNavTree-item', null],
      ['.a63-SidebarNavTree-list > li:nth-child(2) .a63-SidebarNavTree-item', null],
      ['.a63-SidebarNavTree-list > li:nth-child(3) .a63-SidebarNavTree-item', null],
      ['.a63-SidebarNavTree-row', null],
      ['.a63-SidebarNavTree-row-item', null],
      ['.a63-SidebarNavTree-toggle', null],
      ['.a63-SidebarNavTree-chevron', null],
      ['.a63-SidebarNavTree-sub-list', null],
      ['.a63-SidebarNavTree-sub-list .a63-SidebarNavTree-item', null],
    ],
    target: '[data-compare-target]',
    forced: {
      hover: ['hover'],
      'toggle-hover': ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Both tones, at rest, a row and the toggle under the pointer, and the toggle focused, with and without a caller's own classes on the parts; in every look. */
    cases(lists) {
      const values = list => (Array.isArray(list) ? list : list.values)
      const list = []
      for (const tone of values(lists.tones))
        for (const state of ['rest', 'hover', 'toggle-hover', 'focus-visible'])
          for (const caller of [false, true]) list.push({ tone, state, caller })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  toolbar: {
    contract: 'packages/ui-foundation/contracts/components/toolbar.json',
    markup({ orientation }) {
      const across = orientation === 'horizontal' ? 'vertical' : 'horizontal'
      const button = label =>
        `<button type="button" class="a63-Button a63-Toolbar-button" data-slot="button" data-size="sm" data-variant="ghost" data-tone="muted">${label}</button>`
      return `<div class="a63-Toolbar" data-slot="toolbar" role="toolbar" data-orientation="${orientation}" style="width:320px"><div class="a63-Toolbar-group" data-slot="toolbar-group" data-orientation="${orientation}">${button('Bold')}${button('Italic')}</div><div class="a63-Separator a63-Toolbar-separator" data-slot="toolbar-separator" role="separator" data-orientation="${across}"></div><div class="a63-Toolbar-group" data-slot="toolbar-group" data-orientation="${orientation}">${button('Left')}${button('Right')}</div></div>`
    },
    parts: [
      ['.a63-Toolbar', null],
      ['.a63-Toolbar-group', null],
      ['.a63-Toolbar-separator', null],
    ],
    forced: {},
    /** Each orientation, in every look. */
    cases(lists) {
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks)
        for (const orientation of lists.orientations)
          out.push({ orientation, state: 'rest', ...look })
      return out
    },
  },

  'copy-button': {
    contract: 'packages/ui-foundation/contracts/components/copy-button.json',
    markup({ copied, label, bare }) {
      const item = (slot, glyph) =>
        `<span class="a63-CopyButton-item" data-slot="copy-button-item" ${slot === 'check' ? (copied ? '' : 'hidden') : copied ? 'hidden' : ''}>${glyph}${label ? `<span>${slot === 'check' ? 'Copied' : 'Copy'}</span>` : ''}</span>`
      const icon =
        '<svg class="a63-CopyButton-icon" width="24" height="24" aria-hidden="true"></svg>'
      const check = `<svg class="a63-AnimatedCheck a63-CopyButton-check" data-animate="${copied}" width="24" height="24" aria-hidden="true"><path class="a63-AnimatedCheck-path" d="M4 12l5 5L20 6"></path></svg>`
      return `<button type="button" class="a63-Button${bare ? '' : ` a63-CopyButton${label ? '' : ' a63-CopyButton--icon-only'}`}" data-slot="button" data-variant="ghost" data-tone="muted" data-size="${label ? 'sm' : 'icon-sm'}" ${copied ? 'data-copied=""' : ''}><span class="a63-CopyButton-swap" data-slot="copy-button-swap">${item('icon', icon)}${item('check', check)}</span></button>`
    },
    parts: [
      ['.a63-CopyButton', null],
      ['.a63-CopyButton-swap', null],
      ['.a63-CopyButton-item', null],
      ['.a63-CopyButton-icon', null],
      ['.a63-CopyButton-check', null],
      ['.a63-AnimatedCheck-path', null],
    ],
    /** The DevTools pseudo-classes a state forces on the component's root. */
    forced: {
      hover: ['hover'],
      pressed: ['hover', 'active'],
    },
    /** Icon-only and labelled, and the feedback alone in a plain Button, at rest, hovered and pressed, before and after copying, in every look. */
    cases() {
      const list = []
      for (const label of [false, true])
        for (const copied of [false, true])
          for (const state of ['rest', 'hover', 'pressed']) list.push({ label, copied, state })
      // CopyButtonFeedback inside a plain Button, as the docs page actions draw it.
      for (const copied of [false, true])
        for (const state of ['rest', 'hover', 'pressed'])
          list.push({ label: true, copied, state, bare: true })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  menubar: {
    contract: 'packages/ui-foundation/contracts/components/menubar.json',
    markup({ open, dir }) {
      const title = (label, isOpen) =>
        `<button type="button" class="a63-Menubar-trigger" data-slot="menubar-trigger" ${isOpen ? 'data-popup-open=""' : ''}>${label}</button>`
      return `<div class="a63-Menubar-scroller" data-slot="menubar-scroller" ${dir ? `dir="${dir}"` : ''}><div class="a63-Menubar" data-slot="menubar" role="menubar">${title('File', open)}${title('Edit', false)}</div></div>`
    },
    parts: [
      ['.a63-Menubar-scroller', null],
      ['.a63-Menubar', null],
      ['.a63-Menubar-trigger', null],
      ['.a63-Menubar-trigger', '::before'],
    ],
    /** The DevTools pseudo-classes a state forces on the first title. */
    forced: {
      hover: ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    target: '.a63-Menubar-trigger',
    /** Every title state, left to right and right to left, in every look. */
    cases() {
      const list = []
      for (const state of ['rest', 'open', 'hover', 'focus-visible'])
        for (const dir of [null, 'rtl']) list.push({ state, open: state === 'open', dir })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  resizable: {
    contract: 'packages/ui-foundation/contracts/components/resizable.json',
    markup({ orientation, variant, state }) {
      const marks = [
        state === 'dragging' ? 'data-separator="active"' : 'data-separator="inactive"',
        state === 'disabled' || state === 'disabled-hover' ? 'aria-disabled="true"' : '',
      ].join(' ')
      const grip =
        variant === 'grip'
          ? '<div class="a63-Resizable-handle-grip" data-slot="resizable-handle-grip"><svg aria-hidden="true" class="a63-Resizable-handle-grip-icon" width="10" height="10"></svg></div>'
          : ''
      const size =
        orientation === 'vertical' ? 'width:200px;height:160px' : 'width:240px;height:120px'
      return `<div class="a63-Resizable-group" data-panel-group-direction="${orientation}" data-slot="resizable-panel-group" style="${size}"><div data-slot="resizable-panel" style="flex:1"></div><div class="a63-Resizable-handle" role="separator" tabindex="0" data-panel-group-direction="${orientation}" data-slot="resizable-handle" data-variant="${variant}" ${marks}>${grip}</div><div data-slot="resizable-panel" style="flex:1"></div></div>`
    },
    parts: [
      ['.a63-Resizable-group', null],
      ['.a63-Resizable-handle', null],
      ['.a63-Resizable-handle', '::after'],
      ['.a63-Resizable-handle-grip', null],
      ['.a63-Resizable-handle-grip-icon', null],
    ],
    target: '.a63-Resizable-handle',
    forced: {
      hover: ['hover'],
      'disabled-hover': ['hover'],
      'focus-visible': ['focus', 'focus-visible'],
    },
    /** Both orientations and variants in every state, a disabled handle under the pointer too; in every look. */
    cases(lists) {
      const list = []
      for (const orientation of lists.orientations ?? ['horizontal', 'vertical'])
        for (const variant of ['line', 'grip'])
          for (const state of [
            'rest',
            'hover',
            'focus-visible',
            'dragging',
            'disabled',
            'disabled-hover',
          ])
            list.push({ orientation, variant, state })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  separator: {
    contract: 'packages/ui-foundation/contracts/components/separator.json',
    markup({ variant, orientation }) {
      return `<div style="display:flex;height:40px;width:160px"><div class="a63-Separator" data-slot="separator" data-variant="${variant}" data-orientation="${orientation}"></div></div>`
    },
    parts: [['.a63-Separator', null]],
    forced: {},
    /** Every variant in each orientation, in every look. */
    cases(lists) {
      const list = []
      for (const variant of lists.variants)
        for (const orientation of lists.orientations)
          list.push({ variant, orientation, state: 'rest' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },

  skeleton: {
    contract: 'packages/ui-foundation/contracts/components/skeleton.json',
    markup({ shape, dir }) {
      return `<div class="a63-Skeleton" data-slot="skeleton" data-shape="${shape}" ${dir ? `dir="${dir}"` : ''} style="width:120px;height:40px"></div>`
    },
    parts: [
      ['.a63-Skeleton', null],
      ['.a63-Skeleton', '::after'],
    ],
    forced: {},
    /** Every shape, left to right and right to left; in every look. */
    cases(lists) {
      const list = []
      for (const shape of lists.shapes)
        for (const dir of [null, 'rtl']) list.push({ shape, dir, state: 'rest' })
      const looks = THEMES.flatMap(theme => MODES.map(mode => ({ theme, mode, brand: 'blue' })))
      const out = []
      for (const look of looks) for (const c of list) out.push({ ...c, ...look })
      return out
    },
  },
}

/** Properties whose value is the running clock, not the design. */
const IGNORED = new Set(['transition-duration', 'transition-delay', 'animation-play-state'])

function page(root, component, cases) {
  const fileUrl = file => `file://${path.join(root, file)}`
  const rows = cases.map((c, index) => {
    const lookAttributes = [
      c.theme === 'default' ? '' : `data-a63-theme="${c.theme}"`,
      `data-a63-mode="${c.mode}"`,
      `data-a63-brand="${c.brand}"`,
      `class="${c.mode}"`,
    ].join(' ')
    return `<div data-case="${index}" ${lookAttributes} style="padding:8px">${component.markup(c)}</div>`
  })
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('${fileUrl('packages/styles/src/index.css')}');
@import url('${fileUrl('packages/ui-react/src/styles/reset.css')}');
@import url('${fileUrl('packages/ui-react/src/styles/recipes.css')}');
${(component.stylesheets ?? []).map(file => `@import url('${fileUrl(file)}');`).join('\n')}
*, *::before, *::after { transition-duration: 0s !important; transition-delay: 0s !important; animation-play-state: paused !important; }
</style></head><body>${rows.join('\n')}</body></html>`
}

/**
 * The media a case's `media` names, emulated for the whole page it is drawn on; `phone` draws the
 * page in a phone-wide viewport instead.
 */
const MEDIA = {
  'reduced-motion': { reducedMotion: 'reduce' },
  'forced-colors': { forcedColors: 'active' },
  phone: { viewport: { width: 390, height: 844 } },
  // Each side of the small (40rem) and medium (48rem) viewport steps, for a page-shell component
  // whose layout follows the screen.
  'below-sm': { viewport: { width: 639, height: 900 } },
  sm: { viewport: { width: 640, height: 900 } },
  'below-md': { viewport: { width: 767, height: 900 } },
  md: { viewport: { width: 768, height: 900 } },
}

/** Every viewport a page-shell case is drawn at: a phone, each side of each step, and wide. */
const VIEWPORTS = ['phone', 'below-sm', 'sm', 'below-md', 'md', null]

/** Measures every case, each group of cases with the same `media` on a page of its own. */
async function measureAll(browser, root, component, cases) {
  const out = Array.from({ length: cases.length })
  for (const media of new Set(cases.map(c => c.media ?? null))) {
    const indices = [...cases.keys()].filter(index => (cases[index].media ?? null) === media)
    const styles = await measure(
      browser,
      root,
      component,
      indices.map(index => cases[index]),
      media
    )
    indices.forEach((index, at) => (out[index] = styles[at]))
  }
  return out
}

async function measure(browser, root, component, cases, media) {
  const dir = mkdtempSync(path.join(tmpdir(), 'a63-computed-'))
  const file = path.join(dir, 'index.html')
  writeFileSync(file, page(root, component, cases))
  const { viewport = { width: 1200, height: 900 }, ...emulated } = media ? MEDIA[media] : {}
  const context = await browser.newContext({ viewport })
  const tab = await context.newPage()
  if (Object.keys(emulated).length > 0) await tab.emulateMedia(emulated)
  await tab.goto(`file://${file}`, { waitUntil: 'load' })
  await tab.evaluate(async () => {
    await document.fonts.ready
  })
  const session = await context.newCDPSession(tab)
  await session.send('DOM.enable')
  await session.send('CSS.enable')
  const { root: documentNode } = await session.send('DOM.getDocument', { depth: 0 })
  for (const [index, c] of cases.entries()) {
    const forced = component.forced[c.state]
    if (!forced) continue
    const { nodeId } = await session.send('DOM.querySelector', {
      nodeId: documentNode.nodeId,
      selector: `[data-case="${index}"] ${component.target ?? '> *'}`,
    })
    await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: forced })
  }
  // Read in batches: every property of every part of a thousand cases at once is more than
  // one evaluate() result carries.
  const styles = []
  for (let start = 0; start < cases.length; start += 50) {
    styles.push(
      ...(await tab.evaluate(
        ([parts, from, to]) => {
          const out = []
          for (let index = from; index < to; index++) {
            const row = document.querySelector(`[data-case="${index}"]`)
            const caseStyles = {}
            for (const [selector, pseudo] of parts) {
              const element = row.querySelector(selector)
              if (!element) continue
              const computed = getComputedStyle(element, pseudo)
              const values = {}
              for (const property of computed)
                values[property] = computed.getPropertyValue(property)
              caseStyles[`${selector}${pseudo ?? ''}`] = values
            }
            out.push(caseStyles)
          }
          return out
        },
        [component.parts, start, Math.min(start + 50, cases.length)]
      ))
    )
  }
  await context.close()
  rmSync(dir, { recursive: true, force: true })
  return styles
}

const LOOK_KEYS = new Set(['theme', 'mode', 'brand'])
const describe = c =>
  `${c.theme}/${c.mode}/${c.brand} ${Object.entries(c)
    .filter(([key, value]) => !LOOK_KEYS.has(key) && value !== null)
    .map(([key, value]) => `${key}=${value}`)
    .join(' ')}`

async function main() {
  const base = option('base', 'origin/main')
  const name = option('component', 'button')
  const includeCustom = process.argv.includes('--custom')
  const component = COMPONENTS[name]
  if (!component) throw new Error(`No computed-style matrix for "${name}" yet.`)
  const lists = JSON.parse(readFileSync(path.join(repoRoot, component.contract), 'utf8')).lists
  const cases = component.cases(lists)

  const worktree = mkdtempSync(path.join(tmpdir(), 'a63-base-'))
  execFileSync('git', ['worktree', 'add', '--detach', worktree, base], {
    cwd: repoRoot,
    stdio: 'ignore',
  })
  const browser = await chromium.launch(
    process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}
  )
  let differences = []
  try {
    const [before, after] = [
      await measureAll(browser, worktree, component, cases),
      await measureAll(browser, repoRoot, component, cases),
    ]
    cases.forEach((c, index) => {
      for (const part of new Set([...Object.keys(before[index]), ...Object.keys(after[index])])) {
        const [a, b] = [before[index][part] ?? {}, after[index][part] ?? {}]
        for (const property of new Set([...Object.keys(a), ...Object.keys(b)])) {
          if (IGNORED.has(property) || drawsSame(a[property], b[property])) continue
          // Custom properties are how a recipe is written, not what it draws; --custom keeps them.
          if (property.startsWith('--') && !includeCustom) continue
          differences.push(
            `${describe(c)} ${part} ${property}: ${a[property] ?? '(none)'} → ${b[property] ?? '(none)'}`
          )
        }
      }
    })
  } finally {
    await browser.close()
    execFileSync('git', ['worktree', 'remove', '--force', worktree], {
      cwd: repoRoot,
      stdio: 'ignore',
    })
  }
  const parts = component.parts.length
  if (differences.length) {
    const shown = differences.slice(0, Number(option('show', 200)))
    console.error(
      `${name}: ${differences.length} computed-style difference(s) from ${base} across ${cases.length} cases:\n${shown.map(d => `  ${d}`).join('\n')}${differences.length > shown.length ? `\n  … and ${differences.length - shown.length} more` : ''}`
    )
    process.exit(1)
  }
  console.log(
    `${name}: no computed-style difference from ${base} across ${cases.length} cases × ${parts} parts.`
  )
}

await main()
