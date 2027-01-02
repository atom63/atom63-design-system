import { themes, toasterContract } from '@atom63/ui-foundation'
import { Button, PortalContainerProvider, Toaster, toast, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { type CSSProperties, type ComponentProps, useEffect, useState } from 'react'

import { repeatedLandmarks } from '../story-probes'

const meta = {
  title: 'UI React/Toaster',
  component: Toaster,
  argTypes: {
    position: {
      control: 'select',
      options: [
        'top-left',
        'top-center',
        'top-right',
        'bottom-left',
        'bottom-center',
        'bottom-right',
      ],
    },
    variant: { control: 'inline-radio', options: toasterContract.variants },
  },
  args: { position: 'bottom-right' },
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

/*
 * Raises one toast per contract tone when it mounts (and dismisses them when it
 * unmounts), so a capture shows every tone. The toasts stay until dismissed.
 * `toasterId` sends them to one host when a story mounts several.
 */
function RaiseTones({
  richError,
  toasterId,
  withAction,
}: {
  richError?: boolean
  toasterId?: string
  withAction?: boolean
}) {
  useEffect(() => {
    const prefix = toasterId ?? 'tones'
    const options = (tone: string) => ({ duration: Infinity, id: `${prefix}-${tone}`, toasterId })
    toast('Theme draft saved', options('default'))
    toast.info('Tokens reloaded', options('info'))
    toast.success('Page copied as Markdown', options('success'))
    toast.warning('Unsaved theme changes', options('warning'))
    toast.error('Failed to copy to clipboard', {
      ...options('error'),
      ...(richError && { richColors: true }),
      ...(withAction && {
        action: { label: 'Retry', onClick: () => {} },
        description: 'The clipboard is not available in this frame.',
      }),
    })
    toast.loading('Publishing tokens…', options('loading'))
    return () => {
      for (const tone of ['default', 'info', 'success', 'warning', 'error', 'loading']) {
        toast.dismiss(`${prefix}-${tone}`)
      }
    }
  }, [richError, toasterId, withAction])
  return null
}

const LONG_TITLE =
  'Could not publish “Windows Design System in Code” because the media manifest is out of date'

/*
 * Raises the toasts with buttons that stress the row: a one-line title, a title
 * that wraps beside a short action, a long action label, both long, and a cancel
 * with an action. The titles name the cases for the play function.
 */
const ACTION_CASES = {
  short: 'Link copied',
  wrapsBeside: LONG_TITLE,
  longLabel: 'Update ready',
  bothLong: `${LONG_TITLE}.`,
  cancel: 'Delete 3 photos?',
} as const

function RaiseActions({ toasterId }: { toasterId?: string }) {
  useEffect(() => {
    const prefix = toasterId ?? 'actions'
    const options = (id: string) => ({ duration: Infinity, id: `${prefix}-${id}`, toasterId })
    const action = (label: string) => ({ label, onClick: () => {} })
    toast('Moved to Trash', { ...options('plain'), action: action('Undo') })
    toast.success(ACTION_CASES.short, { ...options('short'), action: action('Undo') })
    toast.error(ACTION_CASES.wrapsBeside, { ...options('wrapsBeside'), action: action('Retry') })
    toast.info(ACTION_CASES.longLabel, {
      ...options('longLabel'),
      action: action('Reload to update now'),
    })
    toast.info(ACTION_CASES.bothLong, {
      ...options('bothLong'),
      action: action('Reload to update now'),
      description: 'Run media:push again, then retry.',
    })
    toast(ACTION_CASES.cancel, {
      ...options('cancel'),
      action: action('Delete'),
      cancel: action('Cancel'),
      description: 'This cannot be undone.',
    })
    return () => {
      for (const id of ['plain', 'short', 'wrapsBeside', 'longLabel', 'bothLong', 'cancel']) {
        toast.dismiss(`${prefix}-${id}`)
      }
    }
  }, [toasterId])
  return null
}

type ProviderProps = Omit<ComponentProps<typeof UIProvider>, 'children'>

/*
 * A labelled, fixed-height box that holds one host. The transform makes the box
 * the containing block of Sonner's fixed-position list, so the toasts stack
 * inside the box rather than at the window edge, and several hosts share one
 * capture. The host shows every toast (`expand`).
 */
function ToastStage({
  height = 460,
  label,
  providerProps,
  richError,
  toasterId,
  toasterProps,
  toasts = 'tones',
  withAction,
}: {
  height?: number
  label: string
  richError?: boolean
  providerProps?: ProviderProps
  toasterId: string
  toasterProps?: ComponentProps<typeof Toaster>
  toasts?: 'actions' | 'tones'
  withAction?: boolean
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  return (
    <UIProvider {...providerProps}>
      <div
        style={{
          background: 'var(--a63-surface-panel)',
          borderRadius: 'var(--radius-lg)',
          color: 'var(--a63-text-primary)',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: 6,
          padding: 12,
        }}
      >
        <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>{label}</span>
        <div
          ref={setContainer}
          style={{
            background: 'var(--a63-surface-page)',
            blockSize: height,
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            position: 'relative',
            transform: 'translateZ(0)',
          }}
        >
          <PortalContainerProvider container={container}>
            <Toaster
              expand
              id={toasterId}
              position="bottom-right"
              visibleToasts={6}
              {...toasterProps}
            />
          </PortalContainerProvider>
          {container && toasts === 'tones' ? (
            <RaiseTones richError={richError} toasterId={toasterId} withAction={withAction} />
          ) : null}
          {container && toasts === 'actions' ? <RaiseActions toasterId={toasterId} /> : null}
        </div>
      </div>
    </UIProvider>
  )
}

/*
 * One Toaster per app, mounted at the root. The story raises a toast per tone on
 * load, so the capture has content; the buttons raise more.
 */
export const Playground: Story = {
  render: args => (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast.success('Page copied as Markdown')} variant="outline">
        Success
      </Button>
      <Button onClick={() => toast.error('Failed to copy to clipboard')} variant="outline">
        Error
      </Button>
      <Button onClick={() => toast.info('Tokens reloaded')} variant="outline">
        Info
      </Button>
      <Button onClick={() => toast.warning('Unsaved theme changes')} variant="outline">
        Warning
      </Button>
      <RaiseTones />
      <Toaster expand visibleToasts={6} {...args} />
    </div>
  ),
}

/* Playground in dark mode. The global applies to <html>, so portals are dark too. */
export const Dark: Story = { ...Playground, globals: { mode: 'dark' } }

/* Six toasts in every theme, in one mode. Both modes in one story are 72 toasts, which WebKit takes most of a test's time to lay out. */
function ThemeStages({
  id,
  mode,
  toasterProps,
}: {
  id: string
  mode: 'light' | 'dark'
  toasterProps?: ComponentProps<typeof Toaster>
}) {
  return (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'minmax(0, 1fr)',
        inlineSize: '26rem',
        maxInlineSize: '100%',
      }}
    >
      {themes.map(theme => (
        <ToastStage
          key={theme}
          label={`${theme} / ${mode}${toasterProps?.richColors ? ' / richColors' : ''}`}
          providerProps={{ mode, theme }}
          toasterId={`${id}-${theme}-${mode}`}
          toasterProps={toasterProps}
        />
      ))}
    </div>
  )
}

/* Every tone in every theme, one host per cell. Each host is a Notifications
   region, repeated by design. */
export const Themes: Story = {
  tags: ['no-visual'],
  parameters: repeatedLandmarks,
  render: () => <ThemeStages id="themes" mode="light" />,
  play: async ({ canvasElement }) => {
    await waitForToasts(canvasElement, 6 * themes.length)
    expectToneFills(canvasElement)
  },
}

export const ThemesDark: Story = {
  ...Themes,
  // Storybook reads tags from the source, so a spread does not carry them.
  tags: ['no-visual'],
  render: () => <ThemeStages id="themes" mode="dark" />,
}

/* richColors on the host: every toned toast lays the status tint of its colour
   over the overlay fill and edge, in every theme. */
export const RichColors: Story = {
  parameters: repeatedLandmarks,
  render: () => <ThemeStages id="rich" mode="light" toasterProps={{ richColors: true }} />,
  play: async ({ canvasElement }) => {
    await waitForToasts(canvasElement, 6 * themes.length)
    expectToneFills(canvasElement, { tinted: 4 * themes.length })
  },
}

export const RichColorsDark: Story = {
  ...RichColors,
  render: () => <ThemeStages id="rich" mode="dark" toasterProps={{ richColors: true }} />,
}

/* richColors on one toast: the error is tinted, the other toned toasts are not. */
export const RichColorsOneToast: Story = {
  render: () => (
    <ToastStage label="{ richColors: true } on the error only" richError toasterId="rich-one" />
  ),
  play: async ({ canvasElement }) => {
    await waitForToasts(canvasElement, 6)
    expectToneFills(canvasElement, { tinted: 1 })
  },
}

/* Waits until the hosts inside root show `count` toasts. */
async function waitForToasts(root: HTMLElement, count: number) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (root.querySelectorAll('[data-sonner-toast]').length >= count) return
    await new Promise(resolve => setTimeout(resolve, 20))
  }
  throw new Error(`Expected ${count} toasts`)
}

async function findVisible(root: HTMLElement, selector: string): Promise<HTMLElement> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const element = [...root.querySelectorAll<HTMLElement>(selector)].find(match =>
      match.checkVisibility()
    )
    if (element) return element
    await new Promise(resolve => setTimeout(resolve, 20))
  }
  throw new Error(`Expected a visible ${selector}`)
}

/* The focus-ring colour as the system resolves it at this element. */
function focusRingColor(element: HTMLElement): string {
  const probe = document.createElement('span')
  probe.style.color = 'var(--a63-control-focus-ring-color, var(--a63-focus-ring))'
  element.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

/*
 * Focuses each target and reads its computed outline: the system's focus ring
 * (a solid outline in the focus-ring colour), not Sonner's `outline: none`.
 */
async function expectFocusRings(root: HTMLElement, selectors: string[]) {
  for (const selector of selectors) {
    const target = await findVisible(root, selector)
    target.focus()
    if (!target.matches(':focus-visible')) throw new Error(`Expected ${selector} :focus-visible`)
    const style = getComputedStyle(target)
    if (style.outlineStyle !== 'solid' || Number.parseFloat(style.outlineWidth) < 1) {
      throw new Error(
        `Expected an outline on ${selector}, got ${style.outlineStyle} ${style.outlineWidth}`
      )
    }
    const expected = focusRingColor(target)
    if (style.outlineColor !== expected) {
      throw new Error(`Expected ${selector} outline ${expected}, got ${style.outlineColor}`)
    }
    target.blur()
  }
}

const FRONT_TOAST = '[data-sonner-toast][data-front="true"]'
const ACTION_BUTTON = '[data-sonner-toast] [data-button]'
const CLOSE_BUTTON = '[data-sonner-toast] [data-close-button]'

function StatesStage({ label }: { label: string }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: 12,
        inlineSize: '100%',
      }}
    >
      <ToastStage
        height={560}
        label={label}
        toasterId="states"
        toasterProps={{ closeButton: true }}
        withAction
      />
    </div>
  )
}

/*
 * The interactive states: an error toast with a description and an action, every
 * toast with its close button, and keyboard focus on the front toast. The play
 * function checks the focus ring on the toast, the action and the close button.
 */
export const States: Story = {
  render: () => <StatesStage label="action, close button, keyboard focus" />,
  parameters: { visualState: { focusVisible: FRONT_TOAST } },
  play: async ({ canvasElement }) => {
    await expectFocusRings(canvasElement, [FRONT_TOAST, ACTION_BUTTON, CLOSE_BUTTON])
    expectToneFills(canvasElement)
  },
}

/* A toast and its close button keep the overlay fill and subtle border, unless the toast is toned
   and has richColors: then they lay the status tint of the status colour over the fill and mix its
   status edge into the border. Each toned icon keeps 3:1 on the fill. `tinted` is how many toasts
   should be tinted. */
function expectToneFills(root: HTMLElement, { tinted = 0 }: { tinted?: number } = {}) {
  const status: Record<string, string> = {
    error: 'danger',
    success: 'success',
    warning: 'warning',
    info: 'info',
  }
  const toasts = root.querySelectorAll<HTMLElement>('[data-sonner-toast]')
  if (toasts.length === 0) throw new Error('Expected toasts')
  let tintedCount = 0
  for (const toastElement of toasts) {
    const type = toastElement.dataset.type ?? 'default'
    const statusTone = status[type]
    const tone = toastElement.dataset.richColors === 'true' ? statusTone : undefined
    if (tone) tintedCount += 1
    const fill = tone
      ? `color-mix(in oklab, var(--a63-status-${tone}) var(--a63-status-tint), var(--a63-surface-overlay))`
      : 'var(--a63-surface-overlay)'
    const edge = tone
      ? `color-mix(in oklab, var(--a63-status-${tone}) var(--a63-status-edge), var(--a63-border-subtle))`
      : 'var(--a63-border-subtle)'
    const parts = [toastElement, toastElement.querySelector<HTMLElement>('[data-close-button]')]
    for (const part of parts) {
      if (!part) continue
      const expected = resolvedColour(part, fill, 'backgroundColor')
      const actual = getComputedStyle(part).backgroundColor
      if (actual !== expected) {
        throw new Error(`${type} toast fill: expected ${expected}, got ${actual}`)
      }
      const expectedEdge = resolvedColour(part, edge, 'borderTopColor')
      const actualEdge = getComputedStyle(part).borderTopColor
      if (actualEdge !== expectedEdge) {
        throw new Error(`${type} toast edge: expected ${expectedEdge}, got ${actualEdge}`)
      }
    }
    const icon = toastElement.querySelector<HTMLElement>('[data-icon]')
    if (statusTone && icon) {
      const ratio = contrast(
        getComputedStyle(icon).color,
        getComputedStyle(toastElement).backgroundColor
      )
      if (ratio < 3)
        throw new Error(`${type} icon contrast on its fill: ${ratio.toFixed(2)}, below 3:1`)
    }
  }
  if (tintedCount !== tinted) {
    throw new Error(`Expected ${tinted} tinted toasts, found ${tintedCount}`)
  }
}

/* WCAG contrast of two CSS colours, read back as sRGB through a canvas. */
function contrast(a: string, b: string) {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Expected a 2D canvas')
  const luminance = (colour: string) => {
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = colour
    context.fillRect(0, 0, 1, 1)
    const [r = 0, g = 0, bl = 0] = context.getImageData(0, 0, 1, 1).data
    const linear = (c: number) => {
      const v = c / 255
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(bl)
  }
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/* Keyboard focus on the error toast's action. */
export const FocusVisibleAction: Story = {
  render: () => <StatesStage label="keyboard focus on the action" />,
  parameters: { visualState: { focusVisible: ACTION_BUTTON } },
}

/* Keyboard focus on a close button (the loading toast at the front has none). */
export const FocusVisibleClose: Story = {
  render: () => <StatesStage label="keyboard focus on the close button" />,
  parameters: { visualState: { focusVisible: CLOSE_BUTTON } },
}

/* Forced colors (Windows High Contrast), with keyboard focus on the front toast:
   the outline ring stays where a box-shadow ring would be dropped. */
export const ForcedColors: Story = {
  render: () => <StatesStage label="forced colors, keyboard focus" />,
  parameters: { visualState: { focusVisible: FRONT_TOAST } },
}

/* Right-to-left: the host takes the region's direction, so icons and text read
   right to left and the close button sits at the start corner. */
export const RightToLeft: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: 12,
        inlineSize: '100%',
      }}
    >
      <ToastStage
        label="rtl / ar"
        providerProps={{ dir: 'rtl', lang: 'ar' }}
        toasterId="rtl"
        toasterProps={{
          closeButton: true,
          containerAriaLabel: 'الإشعارات',
          position: 'bottom-left',
          toastOptions: { closeButtonAriaLabel: 'إغلاق الإشعار' },
        }}
      />
    </div>
  ),
}

/*
 * Toasts with buttons, on a pointer and on touch (where a button grows to the
 * control floor). The first text line centres on the action; a long label drops
 * the action below the text, at the end edge; a cancel and an action sit below
 * the text as one row. The play function measures each.
 */
export const Actions: Story = {
  parameters: repeatedLandmarks,
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'minmax(0, 1fr)',
        inlineSize: '26rem',
        maxInlineSize: '100%',
      }}
    >
      <ToastStage height={720} label="pointer" toasterId="actions-pointer" toasts="actions" />
      <ToastStage
        height={760}
        label="touch"
        providerProps={{ input: 'touch' }}
        toasterId="actions-touch"
        toasts="actions"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const host of ACTION_HOSTS) await expectActionLayout(canvasElement, host)
    expectControlCorners(canvasElement)
    expectItemGaps(canvasElement)
  },
}

/** Icon to text, and text to a button beside it, are both the item gap. */
function expectItemGaps(root: HTMLElement) {
  const toasts = root.querySelectorAll<HTMLElement>('[data-sonner-toast]:not(.a63-Toast--inverse)')
  if (toasts.length === 0) throw new Error('Expected toasts')
  for (const toast of toasts) {
    const probe = document.createElement('span')
    probe.style.width = 'var(--a63-spacing-item)'
    probe.style.display = 'block'
    toast.append(probe)
    const expected = probe.getBoundingClientRect().width
    probe.remove()
    const content = toast.querySelector<HTMLElement>(':scope > [data-content]')
    const icon = toast.querySelector<HTMLElement>(':scope > [data-icon]')
    if (!content) throw new Error('Expected toast content')
    const text = content.getBoundingClientRect()
    if (icon) {
      const gap = text.left - icon.getBoundingClientRect().right
      if (Math.abs(gap - expected) > 0.5)
        throw new Error(`Expected icon gap ${expected}px, got ${gap}px`)
    }
    const button = toast.querySelector<HTMLElement>(':scope > [data-button]')
    const box = button?.getBoundingClientRect()
    if (box && box.top < text.bottom && box.left > text.right) {
      const gap = box.left - text.right
      if (Math.abs(gap - expected) > 0.5)
        throw new Error(`Expected button gap ${expected}px, got ${gap}px`)
    }
  }
}

/** Actions and cancels round like any control, so a square theme squares them too. */
function expectControlCorners(root: HTMLElement) {
  const buttons = root.querySelectorAll<HTMLElement>('[data-sonner-toast] [data-button]')
  if (buttons.length === 0) throw new Error('Expected toast buttons')
  for (const button of buttons) {
    const probe = document.createElement('span')
    probe.style.borderRadius = 'var(--a63-control-radius)'
    button.parentElement?.append(probe)
    const expected = getComputedStyle(probe).borderTopLeftRadius
    probe.remove()
    const actual = getComputedStyle(button).borderTopLeftRadius
    if (actual !== expected) {
      throw new Error(`Expected "${button.textContent}" corner ${expected}, got ${actual}`)
    }
  }
}

const rectOf = (element: Element) => element.getBoundingClientRect()
const centreOf = (rect: DOMRect) => rect.top + rect.height / 2

/* Sonner puts no host id in the DOM; the stages render in this order. */
const ACTION_HOSTS = ['pointer', 'touch'] as const
type ActionHost = (typeof ACTION_HOSTS)[number]

async function findActionToast(root: HTMLElement, host: ActionHost, title: string) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const list = root.querySelectorAll('[data-sonner-toaster]')[ACTION_HOSTS.indexOf(host)]
    const toastElement = [
      ...(list?.querySelectorAll<HTMLElement>('[data-sonner-toast]') ?? []),
    ].find(item => item.querySelector('[data-title]')?.textContent === title)
    if (toastElement?.dataset.mounted === 'true') {
      // Let the entry slide finish before measuring.
      await new Promise(resolve => setTimeout(resolve, 450))
      return toastElement
    }
    await new Promise(resolve => setTimeout(resolve, 20))
  }
  throw new Error(`Expected a toast titled "${title}" in ${host}`)
}

function partsOf(toastElement: HTMLElement) {
  const part = (selector: string) => {
    const element = toastElement.querySelector(selector)
    if (!element) throw new Error(`Expected ${selector} in "${toastElement.textContent}"`)
    return element
  }
  const title = part('[data-title]')
  const lineHeight = Number.parseFloat(getComputedStyle(title).lineHeight)
  const icon = toastElement.querySelector('[data-icon]')
  return {
    action: rectOf(part('[data-button]:not([data-cancel])')),
    content: rectOf(part('[data-content]')),
    endPadding: Number.parseFloat(getComputedStyle(toastElement).paddingInlineEnd),
    firstLine: rectOf(title).top + lineHeight / 2,
    icon: icon ? rectOf(icon) : undefined,
    lineHeight,
    toast: rectOf(toastElement),
  }
}

function expectNear(actual: number, expected: number, what: string) {
  if (Math.abs(actual - expected) > 1) {
    throw new Error(`${what}: expected ${expected.toFixed(1)}, got ${actual.toFixed(1)}`)
  }
}

async function expectActionLayout(root: HTMLElement, host: ActionHost) {
  // One line: the line, the icon and the action share a centre, and the toast's
  // padding is the same above the action and below it.
  const short = partsOf(await findActionToast(root, host, ACTION_CASES.short))
  expectNear(centreOf(short.action), short.firstLine, `${host} one line: action centre`)
  if (short.icon) expectNear(centreOf(short.icon), short.firstLine, `${host} one line: icon centre`)
  expectNear(
    short.action.top - short.toast.top,
    short.toast.bottom - short.action.bottom,
    `${host} one line: padding above and below the action`
  )

  // A title that wraps beside a short action: the action stays on the first line.
  const beside = partsOf(await findActionToast(root, host, ACTION_CASES.wrapsBeside))
  if (beside.content.height < beside.lineHeight * 2) {
    throw new Error(`${host}: expected the long title to wrap`)
  }
  expectNear(centreOf(beside.action), beside.firstLine, `${host} wraps beside: action centre`)

  // A long label, under a short or a long title: the action drops below the
  // text, at the end edge.
  for (const title of [ACTION_CASES.longLabel, ACTION_CASES.bothLong]) {
    const below = partsOf(await findActionToast(root, host, title))
    if (below.action.top < below.content.bottom) {
      throw new Error(`${host} "${title}": expected the action below the text`)
    }
    expectNear(
      below.toast.right - below.action.right,
      below.endPadding,
      `${host} "${title}": action at the end edge`
    )
  }

  // A cancel and an action: one row below the text, side by side.
  const cancelToast = await findActionToast(root, host, ACTION_CASES.cancel)
  const withCancel = partsOf(cancelToast)
  const cancelElement = cancelToast.querySelector('[data-cancel]')
  if (!cancelElement) throw new Error(`${host}: expected a cancel button`)
  const cancel = rectOf(cancelElement)
  if (cancel.top < withCancel.content.bottom) {
    throw new Error(`${host}: expected the cancel below the text`)
  }
  expectNear(cancel.top, withCancel.action.top, `${host} cancel: same row as the action`)
  if (withCancel.action.left - cancel.right > 12) {
    throw new Error(`${host}: expected the cancel beside the action`)
  }
}

/*
 * Dark mode with no `theme` prop on the host, the usual setup when the app
 * follows the system's mode: the description, the cancel and the close button
 * take the system's colours, not Sonner's light palette. The play function
 * compares each with the token it reads.
 */
export const DarkParts: Story = {
  render: () => (
    <ToastStage
      height={720}
      label="dark, no theme prop"
      providerProps={{ mode: 'dark' }}
      toasterId="dark-parts"
      toasterProps={{ closeButton: true }}
      toasts="actions"
    />
  ),
  play: async ({ canvasElement }) => {
    const toastElement = await findActionToast(canvasElement, 'pointer', ACTION_CASES.cancel)
    const expectColour = (
      selector: string,
      property: 'backgroundColor' | 'color',
      token: string
    ) => {
      const part = toastElement.querySelector<HTMLElement>(selector)
      if (!part) throw new Error(`Expected ${selector}`)
      const expected = resolvedColour(part, token, property)
      const actual = getComputedStyle(part)[property]
      if (actual !== expected) {
        throw new Error(`${selector} ${property}: expected ${token} (${expected}), got ${actual}`)
      }
    }
    expectColour('[data-description]', 'color', 'var(--a63-text-secondary)')
    expectColour('[data-cancel]', 'backgroundColor', 'var(--a63-surface-muted)')
    expectColour('[data-cancel]', 'color', 'var(--a63-text-primary)')
    expectColour('[data-close-button]', 'backgroundColor', 'var(--a63-surface-overlay)')
    expectColour('[data-close-button]', 'color', 'var(--a63-text-primary)')
    expectToneFills(canvasElement)
  },
}

/* A colour value as the system resolves it at this element. */
function resolvedColour(
  element: HTMLElement,
  value: string,
  property: 'backgroundColor' | 'borderTopColor' | 'color'
) {
  const probe = document.createElement('span')
  probe.style[property] = value
  element.append(probe)
  const colour = getComputedStyle(probe)[property]
  probe.remove()
  return colour
}

/* At phone width on touch: bottom-centre, clear of the home indicator's
   safe-area inset. The play function checks the 44px hit area of the action and
   the close button. */
export const Phone: Story = {
  render: () => (
    <ToastStage
      height={620}
      label="phone"
      providerProps={{
        designLanguage: 'ios',
        input: 'touch',
        style: { '--a63-safe-area-bottom': '34px' } as CSSProperties,
      }}
      toasterId="phone"
      toasterProps={{ closeButton: true, position: 'bottom-center' }}
      withAction
    />
  ),
  play: async ({ canvasElement }) => {
    await expectTouchTargets(canvasElement, [ACTION_BUTTON, CLOSE_BUTTON])
  },
}

/* On a coarse pointer the hit-area pseudo of each target is at least 44px. */
async function expectTouchTargets(root: HTMLElement, selectors: string[]) {
  for (const selector of selectors) {
    const target = await findVisible(root, `[data-a63-input="touch"] ${selector}`)
    const hitArea = getComputedStyle(target, '::before')
    const width = Number.parseFloat(hitArea.width)
    const height = Number.parseFloat(hitArea.height)
    if (!(width >= 44 && height >= 44)) {
      throw new Error(`Expected a 44px hit area on ${selector}, got ${width}x${height}`)
    }
  }
}

function ScopedDarkToastDemo() {
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    toast.success('Dark region saved', { id: 'scoped-dark-story' })
    return () => {
      toast.dismiss('scoped-dark-story')
    }
  }, [])

  return (
    <UIProvider mode="light">
      <div
        style={{
          background: 'var(--a63-surface-panel)',
          color: 'var(--a63-text-primary)',
          minHeight: 240,
          padding: 24,
          width: 480,
          maxWidth: '100%',
        }}
      >
        Light app
        <UIProvider mode="dark">
          <div
            data-testid="dark-toast-region"
            ref={setPortalContainer}
            style={{
              background: 'var(--a63-surface-page)',
              color: 'var(--a63-text-primary)',
              marginBlockStart: 16,
              minHeight: 160,
              padding: 24,
            }}
          >
            Dark region
            <PortalContainerProvider container={portalContainer}>
              <Toaster position="bottom-center" />
            </PortalContainerProvider>
          </div>
        </UIProvider>
      </div>
    </UIProvider>
  )
}

/** A nested dark region owns the toast portal and its font/theme variables. */
export const ScopedDarkRegion: Story = {
  render: () => <ScopedDarkToastDemo />,
  play: async ({ canvasElement }) => {
    const region = canvasElement.querySelector<HTMLElement>('[data-testid="dark-toast-region"]')
    if (!region) throw new Error('Expected the dark toast region')
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const toastEl = region.querySelector<HTMLElement>('[data-sonner-toaster] [data-sonner-toast]')
      if (toastEl) {
        if (toastEl.style.fontFamily !== 'var(--a63-font-app, var(--font-family-sans))') {
          throw new Error(`Expected the application font, got ${toastEl.style.fontFamily}`)
        }
        return
      }
      await new Promise(resolve => setTimeout(resolve, 20))
    }
    throw new Error('Expected the toast inside the dark region')
  },
}

function RaiseOnMount() {
  useEffect(() => {
    toast.loading('Scheduling message…', { id: 'inverse-story' })
    return () => {
      toast.dismiss('inverse-story')
    }
  }, [])
  return null
}

async function findInverseToast(): Promise<HTMLElement> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const element = document.querySelector<HTMLElement>('.a63-Toast--inverse[data-mounted="true"]')
    if (element) return element
    await new Promise(resolve => setTimeout(resolve, 20))
  }
  throw new Error('Expected the inverse toast')
}

/*
 * variant="inverse": a compact pill in the inverse colours with the status icon
 * after the message, the macOS and iOS look for a short status. It is dark on a
 * light app and light on a dark one.
 */
export const Inverse: Story = {
  args: { position: 'bottom-center', variant: 'inverse' },
  render: args => (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast.loading('Scheduling message…')} variant="outline">
        Loading
      </Button>
      <Button onClick={() => toast.success('Message sent')} variant="outline">
        Success
      </Button>
      <RaiseOnMount />
      <Toaster {...args} />
    </div>
  ),
  play: async () => {
    const pill = await findInverseToast()
    const style = getComputedStyle(pill)
    // Half a one-line toast, so a taller one keeps the same corner.
    if (Number.parseFloat(style.borderTopLeftRadius) * 2 < pill.getBoundingClientRect().height) {
      throw new Error(`Expected a pill, got ${style.borderTopLeftRadius}`)
    }
    const icon = pill.querySelector<HTMLElement>('[data-icon]')
    const title = pill.querySelector<HTMLElement>('[data-title]')
    if (!icon || !title) throw new Error('Expected an icon and a message')
    if (icon.getBoundingClientRect().left < title.getBoundingClientRect().right) {
      throw new Error('Expected the icon after the message')
    }
    if (pill.getBoundingClientRect().width >= 356) {
      throw new Error('Expected the pill to hug its message')
    }
  },
}

function RaiseActionOnMount() {
  useEffect(() => {
    toast.success('Moved to third', {
      action: { label: 'Undo', onClick: () => {} },
      duration: Number.POSITIVE_INFINITY,
      id: 'inverse-action-story',
    })
    return () => {
      toast.dismiss('inverse-action-story')
    }
  }, [])
  return null
}

/** The action of an inverse toast is a faint capsule inside the pill, so the page's main button stays the loudest. */
export const InverseAction: Story = {
  args: { position: 'bottom-center', variant: 'inverse' },
  render: args => (
    <div>
      <Button variant="primary">Publish</Button>
      <RaiseActionOnMount />
      <Toaster {...args} />
    </div>
  ),
  play: async () => {
    const pill = await findInverseToast()
    const action = pill.querySelector<HTMLElement>('[data-button]')
    if (!action) throw new Error('Expected an action')
    const { backgroundColor } = getComputedStyle(action)
    if (['rgba(0, 0, 0, 0)', getComputedStyle(pill).backgroundColor].includes(backgroundColor)) {
      throw new Error('Expected an action with a fill of its own')
    }
  },
}
