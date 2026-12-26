// Parts that keep to the room they are given, measured in a browser: jsdom lays nothing out.
import '@atom63/styles'
import '@atom63/styles/themes/aqua'
import '@atom63/styles/themes/retro'
import '@atom63/styles/themes/terminal'
import '../styles/index.css'

import { themes } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'
import type { CSSProperties } from 'react'
import { page } from 'vitest/browser'

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '../components/alert-dialog'
import { AppView } from '../components/app-view'
import { ArtPlate } from '../components/art-plate'
import { Badge } from '../components/badge'
import { Button } from '../components/button'
import { Field, FieldLabel } from '../components/field'
import { Input } from '../components/input'
import { LayeredScene, LayeredSceneContent, LayeredScenePlate } from '../components/layered-scene'
import { MediaTile } from '../components/media-tile'
import { PageTitle } from '../components/page-title'
import { Select, SelectTrigger, SelectValue } from '../components/select'
import { MediaLightbox } from '../media/media-lightbox'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarProvider,
  SidebarSeparator,
} from '../components/sidebar'
import { AppearancePanel, type PersonalizationController } from '../theme'
import { UIProvider } from '../.'

const noop = () => {}
const controller: PersonalizationController = {
  resetPersonalization: noop,
  setBrand: noop,
  setFont: noop,
  setMode: noop,
  setRadius: noop,
  setSurface: noop,
  setSurfaceTint: noop,
  setTheme: noop,
  setTypeScale: noop,
  state: {
    brand: 'blue',
    font: 'theme',
    mode: 'light',
    radius: 'theme',
    surface: 'gray',
    surfaceTint: 0,
    theme: 'modern',
    typeScale: 'default',
  },
}

function part(container: HTMLElement, selector: string): Element {
  const element = container.querySelector(selector)
  if (!element) throw new Error(`No ${selector}`)
  return element
}

/* How far a line's descenders reach past the box that cuts it, in px; 0 or less is whole. */
function cutBelow(element: Element): number {
  const probe = document.createElement('span')
  probe.style.cssText = 'display:inline-block;width:0;height:0'
  element.prepend(probe)
  const baseline = probe.getBoundingClientRect().bottom
  probe.remove()
  const { fontFamily, fontSize, fontWeight } = getComputedStyle(element)
  const context = document.createElement('canvas').getContext('2d')
  if (!context) throw new Error('no canvas')
  context.font = `${fontWeight} ${fontSize} ${fontFamily}`
  const { actualBoundingBoxDescent } = context.measureText('gjpqy')
  return baseline + actualBoundingBoxDescent - element.getBoundingClientRect().bottom
}

afterEach(() => {
  delete document.documentElement.dataset.a63Theme
})

beforeEach(async () => {
  await page.viewport(1280, 900)
})

it('a card-sized plate fills a LayeredScene that is taller than its shape', () => {
  const { container } = render(
    <UIProvider>
      <div style={{ width: 240 }}>
        <LayeredScene>
          <LayeredScenePlate alt="" size="card" src="" />
          <LayeredSceneContent>
            <div style={{ height: 500 }} />
          </LayeredSceneContent>
        </LayeredScene>
      </div>
    </UIProvider>
  )
  const scene = part(container, '.a63-LayeredScene').getBoundingClientRect()
  expect(scene.height).toBeGreaterThanOrEqual(500)
  expect(part(container, '.a63-ArtPlate').getBoundingClientRect().height).toBeCloseTo(
    scene.height,
    0
  )
})

describe.each(themes)('in %s', theme => {
  // 266px is a phone-sized settings pane, 320px a popover.
  it.each([266, 320])('the appearance panel shows every name whole at %ipx', width => {
    const { container } = render(
      <UIProvider theme={theme}>
        <div style={{ width }}>
          <AppearancePanel controller={controller} />
        </div>
      </UIProvider>
    )
    const labels = [
      ...container.querySelectorAll('.a63-VisualChoiceControl-label:not(.sr-only)'),
    ].filter(label => label.scrollWidth > label.clientWidth)
    expect(labels.map(label => label.textContent)).toEqual([])
  })

  it.each(['sans-serif', 'serif', 'monospace'])(
    'a label cut to its box keeps its descenders in %s',
    fontFamily => {
      const { container } = render(
        <UIProvider theme={theme}>
          <div style={{ fontFamily }}>
            <AppearancePanel controller={controller} />
            <Badge>gjpqy</Badge>
            <Button>gjpqy</Button>
            <Select defaultValue="gjpqy">
              <SelectTrigger aria-label="Letters">
                <SelectValue />
              </SelectTrigger>
            </Select>
          </div>
        </UIProvider>
      )
      const parts = ['VisualChoiceControl-label', 'Badge-label', 'Button-text', 'Select-value']
      const cut = parts.flatMap(name => {
        const elements = [...container.querySelectorAll(`.a63-${name}:not(.sr-only)`)]
        expect(elements).not.toHaveLength(0)
        return elements.some(element => cutBelow(element) > 0.5) ? [name] : []
      })
      expect(cut).toEqual([])
    }
  )

  it('a card-sized ArtPlate in a narrow column holds all its text', () => {
    const { container } = render(
      <UIProvider theme={theme}>
        <div style={{ width: 240 }}>
          <ArtPlate alt="" safeArea="start" size="card" src="">
            <p>Text over a picture that takes a good few lines to say what it has to say</p>
          </ArtPlate>
        </div>
      </UIProvider>
    )
    const plate = part(container, '.a63-ArtPlate').getBoundingClientRect()
    const text = part(container, 'p').getBoundingClientRect()
    expect(text.bottom).toBeLessThanOrEqual(plate.bottom)
    expect(text.right).toBeLessThanOrEqual(plate.right)
    expect(text.width).toBeGreaterThan(plate.width / 2)
  })

  it('a card-sized ArtPlate with little text keeps its shape', () => {
    const { container } = render(
      <UIProvider theme={theme}>
        <div style={{ width: 320 }}>
          <ArtPlate alt="" size="card" src="">
            <p>Short</p>
          </ArtPlate>
        </div>
      </UIProvider>
    )
    const plate = part(container, '.a63-ArtPlate').getBoundingClientRect()
    const shape = window.innerWidth < 768 ? 5 / 4 : 9 / 16
    expect(plate.height).toBeCloseTo(plate.width * shape, 0)
  })

  it('an AlertDialog title and its media never overlap', () => {
    // The dialog is drawn in a portal on the body, past the provider's own scope.
    document.documentElement.dataset.a63Theme = theme
    const { getByTestId, getByText } = render(
      <UIProvider theme={theme}>
        <AlertDialog open>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia data-testid="media" />
              <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
            </AlertDialogHeader>
          </AlertDialogContent>
        </AlertDialog>
      </UIProvider>
    )
    const media = getByTestId('media').getBoundingClientRect()
    const title = getByText('Leave without saving?').getBoundingClientRect()
    expect(Math.max(title.top - media.bottom, media.top - title.bottom)).toBeGreaterThanOrEqual(0)
  })

  it('a label beside a control that fills the row stays on one line', () => {
    const { getByText } = render(
      <UIProvider theme={theme}>
        <div style={{ width: 266 }}>
          <Field orientation="horizontal">
            <FieldLabel>Display name</FieldLabel>
            <Input aria-label="Display name" />
          </Field>
        </div>
      </UIProvider>
    )
    const range = document.createRange()
    range.selectNodeContents(getByText('Display name'))
    expect(range.getClientRects()).toHaveLength(1)
  })
})

it('a very long word in a label beside a control wraps instead of leaving the row', () => {
  const { getByTestId } = render(
    <UIProvider>
      <div data-testid="row" style={{ width: 266 }}>
        <Field orientation="horizontal">
          <FieldLabel>{'Donaudampfschifffahrtsgesellschaft'.repeat(2)}</FieldLabel>
          <Input aria-label="Name" />
        </Field>
      </div>
    </UIProvider>
  )
  const row = getByTestId('row')
  expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
  expect(part(row, '[data-slot="input-control"]').getBoundingClientRect().width).toBeGreaterThan(90)
})

it('a SidebarGroupAction is level with its label', () => {
  const { getByText, getByRole } = render(
    <UIProvider>
      <SidebarProvider keyboardShortcut={false}>
        <Sidebar collapsible="none">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Files</SidebarGroupLabel>
              <SidebarGroupAction aria-label="Add" />
              <SidebarGroupContent style={{ height: 200 }} />
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </UIProvider>
  )
  const middle = (box: DOMRect) => box.top + box.height / 2
  const label = getByText('Files').getBoundingClientRect()
  const action = getByRole('button', { name: 'Add' }).getBoundingClientRect()
  expect(Math.abs(middle(action) - middle(label))).toBeLessThanOrEqual(1)
  expect(action.left).toBeGreaterThan(label.left + label.width / 2)
})

it('MediaTiles in a row line their pictures up when one has a longer caption', () => {
  const { container } = render(
    <UIProvider>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: 300 }}>
        <MediaTile description="Seed 14" label="Dusk" media={<svg />} />
        <MediaTile label="Selected" media={<svg />} />
      </div>
    </UIProvider>
  )
  const tops = [...container.querySelectorAll('.a63-MediaTile-media')].map(
    media => media.getBoundingClientRect().top
  )
  expect(tops[0]).toBe(tops[1])
})

it('a MediaTile with its caption hidden is exactly its picture, still named', () => {
  const { container, getByRole } = render(
    <UIProvider>
      <div style={{ width: 120 }}>
        <MediaTile
          aspectRatio="3 / 4"
          caption="hidden"
          description="Seed 14"
          label="Dusk"
          media={<svg />}
        />
      </div>
    </UIProvider>
  )
  const box = (selector: string) => {
    const rect = container.querySelector(selector)?.getBoundingClientRect()
    return [rect?.left, rect?.top, rect?.width, rect?.height]
  }
  expect(box('.a63-MediaTile')).toEqual(box('.a63-MediaTile-media'))
  expect(box('.a63-MediaTile').slice(2)).toEqual([120, 160])
  expect(getByRole('button', { name: /Dusk/ })).toBeVisible()
})

it('a muted MediaTile fades its picture as far as --a63-media-muted-opacity', () => {
  const { container } = render(
    <UIProvider>
      <MediaTile label="Dusk" media={<svg />} muted />
      <i style={{ opacity: 'var(--a63-media-muted-opacity)' }} />
    </UIProvider>
  )
  const opacity = (selector: string) => {
    const element = container.querySelector(selector)
    return element ? getComputedStyle(element).opacity : undefined
  }
  expect(opacity('i')).toBe('0.56')
  expect(opacity('.a63-MediaTile-media > svg')).toBe(opacity('i'))
  expect(opacity('.a63-MediaTile-caption')).toBe('1')
})

it('a lightbox with actions keeps its slide on screen in an app with no CSS reset', () => {
  render(
    <UIProvider>
      <MediaLightbox
        actions={() => <button type="button">Pick</button>}
        index={0}
        items={[{ alt: 'Dusk', id: 'dusk', src: 'data:image/svg+xml,<svg/>', title: 'Dusk' }]}
        onIndexChange={() => {}}
        onOpenChange={() => {}}
        open
      />
    </UIProvider>
  )
  const slide = document.querySelector<HTMLElement>('[data-slot="media-lightbox-slide"]')
  const dock = document.querySelector<HTMLElement>('[data-slot="media-lightbox-dock"]')
  if (!slide?.parentElement || !dock) throw new Error('no slide or no dock')
  // The slide ends where the dock starts: the room for it comes off the slide's size.
  const stage = slide.parentElement.getBoundingClientRect()
  const { bottom, top } = slide.getBoundingClientRect()
  expect(dock.offsetHeight).toBeGreaterThan(0)
  expect(top).toBeGreaterThan(stage.top)
  expect(Math.abs(stage.bottom - dock.offsetHeight - bottom)).toBeLessThanOrEqual(1)
})

describe('a sticky row under PageTitle', () => {
  const screen = (
    <>
      <PageTitle title="Albums" />
      <div
        data-testid="row"
        style={{ height: 40, position: 'sticky', top: 'var(--a63-page-title-bar-size)' }}
      />
      <div style={{ height: 3000 }} />
    </>
  )
  const nextFrame = () =>
    new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  /* The bar's lower end less its own edge, which the row covers. */
  const barEnd = (container: HTMLElement) => {
    const bar = container.querySelector('[data-slot="page-title-bar"]')
    if (!bar) throw new Error('no bar')
    return (
      bar.getBoundingClientRect().bottom -
      Number.parseFloat(getComputedStyle(bar).borderBottomWidth)
    )
  }

  it('sits under the bar in a scrolling region', async () => {
    const { container, getByTestId } = render(
      <UIProvider>
        <div data-testid="scroller" style={{ height: 300, overflowY: 'auto' }}>
          {screen}
        </div>
      </UIProvider>
    )
    getByTestId('scroller').scrollTop = 400
    await nextFrame()
    const top = getByTestId('scroller').getBoundingClientRect().top
    expect(barEnd(container)).toBeGreaterThan(top + 20)
    expect(getByTestId('row').getBoundingClientRect().top).toBeCloseTo(barEnd(container), 1)
  })

  it('stacks under the top bar of an AppView that scrolls the document, safe area counted once', async () => {
    const { container, getByTestId } = render(
      <UIProvider>
        <div style={{ '--a63-safe-area-top': '47px' } as CSSProperties}>
          <AppView layout="phone" scroll="document" topBar={<span>Studio</span>}>
            {screen}
          </AppView>
        </div>
      </UIProvider>
    )
    window.scrollTo(0, 400)
    await nextFrame()
    const topBar = container
      .querySelector('[data-slot="app-view-top-bar"]')
      ?.getBoundingClientRect()
    const bar = container.querySelector('[data-slot="page-title-bar"]')
    expect(topBar?.top).toBe(0)
    expect(bar?.getBoundingClientRect().top).toBeCloseTo(topBar?.bottom ?? -1, 0)
    expect(bar && getComputedStyle(bar).paddingTop).toBe('0px')
    expect(getByTestId('row').getBoundingClientRect().top).toBeCloseTo(barEnd(container), 1)
    window.scrollTo(0, 0)
  })

  it('clears the safe area with the bar where there is no top bar', async () => {
    const { container, getByTestId } = render(
      <UIProvider>
        <div style={{ '--a63-safe-area-top': '47px' } as CSSProperties}>
          <AppView layout="phone" scroll="document">
            {screen}
          </AppView>
        </div>
      </UIProvider>
    )
    window.scrollTo(0, 400)
    await nextFrame()
    expect(
      container.querySelector('[data-slot="page-title-bar"]')?.getBoundingClientRect().top
    ).toBe(0)
    expect(getByTestId('row').getBoundingClientRect().top).toBeCloseTo(barEnd(container), 1)
    expect(barEnd(container)).toBeGreaterThan(47 + 40)
    window.scrollTo(0, 0)
  })
})

it('a SidebarSeparator is inset at both ends', () => {
  const { container } = render(
    <UIProvider>
      <SidebarProvider keyboardShortcut={false}>
        <Sidebar collapsible="none">
          <SidebarContent>
            <SidebarSeparator />
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </UIProvider>
  )
  const content = part(container, '.a63-Sidebar-content').getBoundingClientRect()
  const rule = part(container, '.a63-Sidebar-separator').getBoundingClientRect()
  expect(rule.left - content.left).toBeCloseTo(content.right - rule.right, 1)
  expect(rule.left).toBeGreaterThan(content.left)
})
