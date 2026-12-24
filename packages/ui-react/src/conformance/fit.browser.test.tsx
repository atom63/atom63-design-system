// Parts that keep to the room they are given, measured in Chromium: jsdom lays nothing out.
import '@atom63/styles'
import '@atom63/styles/themes/aqua'
import '@atom63/styles/themes/retro'
import '@atom63/styles/themes/terminal'
import '../styles/index.css'

import { themes } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'
import { page } from 'vitest/browser'

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '../components/alert-dialog'
import { ArtPlate } from '../components/art-plate'
import { Field, FieldLabel } from '../components/field'
import { Input } from '../components/input'
import { MediaTile } from '../components/media-tile'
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

afterEach(() => {
  delete document.documentElement.dataset.a63Theme
})

beforeEach(async () => {
  await page.viewport(1280, 900)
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
    expect(text.width).toBeGreaterThan(plate.width / 2)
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
