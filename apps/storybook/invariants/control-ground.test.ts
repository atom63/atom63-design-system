/**
 * Control-ground invariant: a control's resting fill never matches the container it sits on.
 *
 * Tracks and quiet fills are drawn in the muted surface, and so are several containers
 * (atom63-design-system#878). Each container below declares the ground it paints
 * (`data-a63-ground`), which moves the fills inside it one step deeper; a page or panel surface
 * nested in it moves them back. Every container is rendered with every quiet control in it, in
 * every theme and mode, and the painted colours are compared. A new container that paints the
 * muted surface goes in CONTAINERS.
 */
import {
  AlertDialogFooter,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  DialogFooter,
  DrawerFooter,
  Frame,
  FramePanel,
  Input,
  ItemGroup,
  Kbd,
  Progress,
  SegmentedControl,
  SheetFooter,
  Sidebar,
  SidebarProvider,
  Slider,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
} from '@atom63/ui-react'
import { AppView } from '@atom63/ui-react/layout'
import '@atom63/ui-react/styles.css'
import { themes } from '@atom63/ui-foundation'
import { createElement as h, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import { freezeMotion } from '../.storybook/stable-media'

freezeMotion()

/** The least lightness step (OKLab L for greys) at which a fill still reads on its ground. */
const STEP = 0.02
/** The least step for an edge to mark a control on its own (Retro and Terminal draw one on tracks). */
const EDGE_STEP = 0.05
const MODES = ['light', 'dark'] as const

const controls = h(
  'div',
  null,
  h(SegmentedControl, {
    'aria-label': 'View',
    defaultValue: 'a',
    items: [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ],
  }),
  h(Slider, { 'aria-label': 'Volume', defaultValue: 40 }),
  h(Progress, { 'aria-label': 'Upload', value: 60 }),
  h(Tabs, { defaultValue: 'a' }, h(TabsList, null, h(TabsTrigger, { value: 'a' }, 'A'))),
  h(Input, { 'aria-label': 'Name', variant: 'filled' }),
  h(Textarea, { 'aria-label': 'Note', variant: 'filled' }),
  h(Button, { variant: 'secondary' }, 'Reset'),
  h(Badge, { variant: 'muted' }, 'Draft'),
  h(Kbd, null, 'K'),
  h(Avatar, null, h(AvatarFallback, null, 'YZ'))
)

/** The part of each control above that paints its resting fill. */
const FILLS = [
  '.a63-SegmentedControl-track',
  '.a63-Slider-track',
  '.a63-Progress-track',
  '.a63-Tabs-list',
  '.a63-Input',
  '.a63-Textarea',
  '.a63-Button',
  '.a63-Badge',
  '.a63-Kbd',
  '.a63-Avatar-fallback',
]

/** A popup's surface, which its footer washes with the muted fill. */
const onOverlay = (children: ReactNode) =>
  h('div', { style: { background: 'var(--a63-surface-overlay)' } }, children)

/** Containers that paint the muted surface, or a wash of it. */
const CONTAINERS: Record<string, (children: ReactNode) => ReactNode> = {
  Frame: children => h(Frame, null, children),
  'FramePanel surface="muted"': children =>
    h(Frame, null, h(FramePanel, { surface: 'muted' }, children)),
  'Card variant="filled"': children => h(Card, { variant: 'filled' }, children),
  'Card variant="ghost" in a filled Card': children =>
    h(Card, { variant: 'filled' }, h(Card, { variant: 'ghost' }, children)),
  'ItemGroup surface="muted"': children =>
    h(ItemGroup, { surface: 'muted', variant: 'inset' }, children),
  DialogFooter: children => onOverlay(h(DialogFooter, null, children)),
  AlertDialogFooter: children => onOverlay(h(AlertDialogFooter, null, children)),
  SheetFooter: children => onOverlay(h(SheetFooter, null, children)),
  DrawerFooter: children => onOverlay(h(DrawerFooter, null, children)),
  'AppView panel': children => h(AppView, { panel: children, chrome: 'flush' }, 'Main'),
  'AppView rail': children => h(AppView, { rail: children, chrome: 'flush' }, 'Main'),
  Sidebar: children => h(SidebarProvider, null, h(Sidebar, null, children)),
  'Sidebar collapsible="none"': children =>
    h(SidebarProvider, null, h(Sidebar, { collapsible: 'none' }, children)),
}

/** Page and panel surfaces nested in a muted container: the fills are the ones the page has. */
const NESTED: Record<string, (children: ReactNode) => ReactNode> = {
  'FramePanel in a Frame': children => h(Frame, null, h(FramePanel, null, children)),
  'Card in a filled Card': children => h(Card, { variant: 'filled' }, h(Card, null, children)),
  'Card in a muted ItemGroup': children =>
    h(ItemGroup, { surface: 'muted', variant: 'inset' }, h(Card, null, children)),
}

const canvas = document.createElement('canvas')
canvas.width = canvas.height = 1
const context = canvas.getContext('2d', { willReadFrequently: true })

/** Paints the layers bottom first and returns the perceived lightness of the result. */
function lightness(layers: string[]): number {
  if (!context) throw new Error('no 2d context')
  for (const layer of layers) {
    context.fillStyle = layer
    context.fillRect(0, 0, 1, 1)
  }
  const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data
  const linear = (value: number) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return Math.cbrt(0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b))
}

/** The colours of the hard lines a box shadow draws: Retro's bevels and Terminal's outlines. */
function shadowLines(shadow: string): string[] {
  return shadow.split(/,(?![^(]*\))/).flatMap(layer => {
    const [x, y, blur, spread] = [...layer.matchAll(/(-?[\d.]+)px/g)].map(match => Number(match[1]))
    const color = layer.replace(/-?[\d.]+px|inset/g, '').trim()
    return color && blur === 0 && (x || y || spread) ? [color] : []
  })
}

/** Every fill under the element, the canvas first. */
function layersUnder(element: Element): string[] {
  const layers: string[] = []
  for (let node = element.parentElement; node; node = node.parentElement)
    layers.unshift(getComputedStyle(node).backgroundColor)
  return ['white', ...layers]
}

/** Renders the container on the page and measures it in every theme and mode. */
async function inEveryLook(node: ReactNode, measure: (host: HTMLElement, look: string) => void) {
  await page.viewport(1280, 900)
  const host = document.createElement('div')
  host.style.background = 'var(--a63-surface-page)'
  // Resting fills only, wherever the pointer was left.
  host.style.pointerEvents = 'none'
  document.body.append(host)
  const root = createRoot(host)
  const html = document.documentElement
  try {
    flushSync(() => root.render(node))
    for (const theme of themes)
      for (const mode of MODES) {
        html.setAttribute('data-a63-theme', theme)
        html.classList.remove(...MODES)
        html.classList.add(mode)
        measure(host, `${theme} ${mode}`)
      }
  } finally {
    root.unmount()
    host.remove()
    html.removeAttribute('data-a63-theme')
    html.classList.remove(...MODES)
  }
}

function find(host: Element, selector: string): Element {
  const control = host.querySelector(selector)
  if (!control) throw new Error(`Nothing matches ${selector}`)
  return control
}

describe('a control fill stays off the muted container it sits on', () => {
  for (const [name, wrap] of Object.entries(CONTAINERS))
    it(name, async () => {
      const flat: string[] = []
      await inEveryLook(wrap(controls), (host, look) => {
        for (const selector of FILLS) {
          const control = find(host, selector)
          const under = layersUnder(control)
          const style = getComputedStyle(control)
          const off = (paint: string) => Math.abs(lightness([...under, paint]) - lightness(under))
          const bordered =
            parseFloat(style.borderTopWidth) > 0 && off(style.borderTopColor) >= EDGE_STEP
          const lined = shadowLines(style.boxShadow).some(line => off(line) >= EDGE_STEP)
          const step = off(style.backgroundColor)
          if (step < STEP && !bordered && !lined)
            flat.push(`${look} ${selector}: ${step.toFixed(3)}`)
        }
      })
      expect(flat, name).toEqual([])
    })
})

describe('a page or panel surface in a muted container has the fills of the page', () => {
  for (const [name, wrap] of Object.entries(NESTED))
    it(name, async () => {
      const node = h('div', null, h('section', null, controls), h('article', null, wrap(controls)))
      await inEveryLook(node, (host, look) => {
        for (const selector of FILLS)
          expect(
            getComputedStyle(find(host, `article ${selector}`)).backgroundColor,
            `${look} ${selector}`
          ).toBe(getComputedStyle(find(host, `section ${selector}`)).backgroundColor)
      })
    })
})
