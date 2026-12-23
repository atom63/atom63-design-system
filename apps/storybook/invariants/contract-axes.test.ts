/**
 * Contract-axis invariants: every value a component contract lists for an axis
 * (variant, size, shape, tone, orientation, side, …) is rendered through that
 * component's Playground story, left to right in light mode and right to left
 * in dark mode, and must hold the invariants below. Stories pick a handful of
 * combinations by hand; this sweep covers every value the contract promises.
 *
 * Invariants, each one a class of bug fixed before (see
 * docs/design-system/audits/bug-invariant-ledger.md):
 *
 * 1. It renders without an error or a React warning.
 * 2. Where the story mirrors the axis onto the DOM (`data-<axis>="<default>"`
 *    at rest), the value passed reaches the DOM unchanged (#187, #307, #310).
 * 3. axe finds no violation (#331, #340, #405).
 * 4. At phone width the page does not scroll sideways (#536, #521).
 *
 * A value that breaks an invariant on purpose, or until a fix lands, goes in
 * KNOWN_GAPS with the reason; the entry fails once the gap is closed, so it
 * must be removed then.
 */
import * as foundation from '@atom63/ui-foundation'
import { composeStories } from '@storybook/react-vite'
import axe from 'axe-core'
import { createElement, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { freezeMotion, pinRemoteImages } from '../.storybook/stable-media'
import {
  checkHorizontalOverflow,
  checkPopupOverflow,
  OVERFLOW_VIEWPORTS,
  PHONE_VIEWPORT,
} from '../craft/rules'

// Read every colour and box at its end state: a transition caught midway (a
// selected fill fading in) is not what a reader sees.
freezeMotion()
pinRemoteImages()

type StoryModule = Parameters<typeof composeStories>[0]

const storyModules = import.meta.glob<StoryModule>(
  '../../../packages/ui-react/src/components/*/*.stories.tsx',
  { eager: true }
)

/** `<component>/<axis>=<value>/<invariant>` → why the gap is accepted for now. */
const KNOWN_GAPS: Record<string, string> = {
  'button/variant=overlay/axe':
    'drawn for photos and video (rule 8); the Playground sets it on the plain page, where its label is not meant to be read',
  'button/variant=glass/axe':
    'drawn for photos and video (rule 8); the Playground sets it on the plain page, where its label is not meant to be read',
}

interface Axis {
  /** The prop the value is passed as, and the `data-*` attribute it mirrors to. */
  prop: string
  values: readonly string[]
  defaultValue: string
}

const camel = (slug: string) => slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase())
const kebab = (name: string) => name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)

/** The axes a contract declares: every `defaultX` with a list of X values. */
function axesOf(contract: Record<string, unknown>): Axis[] {
  const axes: Axis[] = []
  for (const [key, value] of Object.entries(contract)) {
    const match = /^default([A-Z]\w*)$/.exec(key)
    if (!match || typeof value !== 'string') continue
    const prop = match[1].charAt(0).toLowerCase() + match[1].slice(1)
    const plural = [`${prop}s`, `${prop}es`, prop.replace(/y$/, 'ies')]
      .map(name => contract[name])
      .find(Array.isArray) as readonly string[] | undefined
    if (plural && plural.length > 1 && plural.includes(value)) {
      axes.push({ prop, values: plural, defaultValue: value })
    }
  }
  return axes
}

interface Subject {
  slug: string
  axes: Axis[]
  /** The contract's `data-slot` values: an axis counts only on the component's own parts. */
  slots: readonly string[]
  /** The Playground story, composed once per environment (mode). */
  stories: Record<'light' | 'dark', ComponentType>
}

const subjects: Subject[] = Object.entries(storyModules)
  .flatMap(([file, module]) => {
    const slug = /components\/([^/]+)\/\1\.stories\.tsx$/.exec(file)?.[1]
    if (!slug) return []
    const contract = (foundation as Record<string, unknown>)[`${camel(slug)}Contract`]
    if (!contract || typeof contract !== 'object') return []
    const axes = axesOf(contract as Record<string, unknown>)
    const compose = (mode: 'light' | 'dark') => {
      const composed = composeStories(module, { initialGlobals: { mode } })
      return (composed.Playground ?? composed.Default) as ComponentType | undefined
    }
    const light = compose('light')
    const dark = compose('dark')
    if (!light || !dark || axes.length === 0) return []
    const slots = ((contract as { slots?: readonly string[] }).slots ?? []).filter(
      slot => typeof slot === 'string'
    )
    return [{ slug, axes, slots, stories: { light, dark } }]
  })
  .sort((a, b) => a.slug.localeCompare(b.slug))

/** Wide enough for the parts a phone layout hides behind a sheet or a menu. */
const ROUND_TRIP_VIEWPORT = { width: 1280, height: 900 }

const ENVIRONMENTS = [
  { dir: 'ltr', mode: 'light' },
  { dir: 'rtl', mode: 'dark' },
] as const

async function render(
  Story: ComponentType,
  props: Record<string, unknown>,
  env: (typeof ENVIRONMENTS)[number]
) {
  const html = document.documentElement
  html.setAttribute('dir', env.dir)
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  flushSync(() => root.render(createElement(Story, props)))
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
  return {
    host,
    cleanup: () => {
      root.unmount()
      document.body.replaceChildren()
      html.removeAttribute('dir')
    },
  }
}

const attribute = (axis: Axis) => `data-${kebab(axis.prop)}`
/**
 * The selectors that carry an axis on the component's own parts. An axis of a
 * part (`menuButtonSize`, `dotShape`) is also stamped as the part's own
 * attribute (`data-size` on the `…-menu-button` slot, `data-shape` on `…-dot`).
 */
function carriers(slots: readonly string[], axis: Axis, value: string) {
  const own = slots.map(slot => `[data-slot="${CSS.escape(slot)}"]`).join(', ') || '*'
  const found = [{ attr: attribute(axis), parts: own }]
  const split = /^([a-z]\w*?)([A-Z][a-z]+)$/.exec(axis.prop)
  if (split) {
    const part = kebab(split[1])
    const partSlots = slots.filter(slot =>
      [part, `${part}s`].some(name => slot === name || slot.endsWith(`-${name}`))
    )
    if (partSlots.length) {
      found.push({
        attr: `data-${kebab(split[2].charAt(0).toLowerCase() + split[2].slice(1))}`,
        parts: partSlots.map(slot => `[data-slot="${CSS.escape(slot)}"]`).join(', '),
      })
    }
  }
  return found.map(({ attr, parts }) => ({ selector: `[${attr}="${CSS.escape(value)}"]`, parts }))
}

/**
 * Whether one of the component's own parts carries `value` for the axis.
 * Portals render into the body, so the whole document is searched; a nested
 * component (a Button inside a dialog footer) does not count.
 */
function mirrors(slots: readonly string[], axis: Axis, value: string) {
  return carriers(slots, axis, value).some(({ selector, parts }) =>
    [...document.querySelectorAll(selector)].some(element => element.matches(parts))
  )
}

/** Records a broken invariant, or the closing of a known gap. */
function verdict(key: string, broken: string | null) {
  const gap = KNOWN_GAPS[key]
  if (gap) {
    expect(
      broken,
      `${key} is listed in KNOWN_GAPS (${gap}) but now holds; remove the entry`
    ).not.toBeNull()
  } else {
    expect(broken, `${key}: ${broken}`).toBeNull()
  }
}

describe('contract axes', () => {
  afterEach(() => vi.restoreAllMocks())

  it('finds the components to sweep', () => {
    expect(subjects.length).toBeGreaterThan(20)
  })

  for (const { slug, axes, slots, stories } of subjects) {
    for (const axis of axes) {
      for (const value of axis.values) {
        for (const env of ENVIRONMENTS) {
          it(`${slug} ${axis.prop}=${value} (${env.dir}, ${env.mode})`, async () => {
            const story = stories[env.mode]
            await page.viewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height)
            const errors: string[] = []
            vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
              errors.push(args.map(String).join(' '))
            })
            let rendered: Awaited<ReturnType<typeof render>> | undefined
            let thrown: string | null = null
            try {
              rendered = await render(story, { [axis.prop]: value }, env)
            } catch (error) {
              thrown = String(error)
            }
            const base = `${slug}/${axis.prop}=${value}`
            try {
              verdict(`${base}/renders`, thrown ?? (errors.length ? errors[0].slice(0, 600) : null))
              if (!rendered) return

              // Round trip: only where the story stamps the axis at its default.
              // It runs at desktop width, where a responsive part (the Sidebar's
              // menu, which is a closed sheet on a phone) is on the page.
              if (value !== axis.defaultValue) {
                rendered.cleanup()
                await page.viewport(ROUND_TRIP_VIEWPORT.width, ROUND_TRIP_VIEWPORT.height)
                const probe = await render(story, {}, env)
                const stamped = mirrors(slots, axis, axis.defaultValue)
                probe.cleanup()
                const swept = await render(story, { [axis.prop]: value }, env)
                const carried = mirrors(slots, axis, value)
                swept.cleanup()
                await page.viewport(PHONE_VIEWPORT.width, PHONE_VIEWPORT.height)
                rendered = await render(story, { [axis.prop]: value }, env)
                if (stamped) {
                  verdict(
                    `${base}/round-trip`,
                    carried
                      ? null
                      : `no ${carriers(slots, axis, value)
                          .map(c => c.selector)
                          .join(' or ')} rendered`
                  )
                }
              }

              const results = await axe.run(document.body, {
                rules: { region: { enabled: false } },
                resultTypes: ['violations'],
              })
              verdict(
                `${base}/axe`,
                results.violations.length
                  ? results.violations
                      .map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)
                      .join('; ')
                  : null
              )

              const overflow = []
              for (const { width, height } of OVERFLOW_VIEWPORTS) {
                await page.viewport(width, height)
                await new Promise(resolve => requestAnimationFrame(resolve))
                overflow.push(...checkHorizontalOverflow(document), ...checkPopupOverflow(document))
              }
              verdict(
                `${base}/overflow`,
                overflow.length ? overflow.map(v => `${v.element} ${v.detail}`).join('; ') : null
              )
            } finally {
              rendered?.cleanup()
            }
          })
        }
      }
    }
  }
})
