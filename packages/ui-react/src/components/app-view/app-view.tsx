'use client'

import {
  type AppViewBarDivider,
  type AppViewChrome,
  type AppViewLayout,
  type AppViewScroll,
  type AppViewTopBarSpan,
  appViewContract,
} from '@atom63/ui-foundation'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { useKeyboardInset } from '../../hooks/use-keyboard-inset'
import type { Ground } from '../../lib/ground'
import { mergeRefs } from '../../lib/merge-refs'
import {
  type AppViewResizeBounds,
  AppViewResizeHandle,
  type AppViewResizeSide,
  useAppViewWidths,
} from './app-view-resize'

export type { AppViewResizeSide }

export type AppViewProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The main region; it is the only part that scrolls, unless `scroll="document"`. */
  children: React.ReactNode
  /**
   * What scrolls. `region` (the default): the view is as tall as the viewport
   * and only the main region (and each side column) scrolls, as in a desktop
   * app window. `document`: the page scrolls, as a phone web app or a PWA in a
   * browser should, so the status-bar tap scrolls to the top, the browser bars
   * collapse and scroll restoration works. The top bar sticks to the top, the
   * docked bar and the tab bar stick to the bottom, and side columns stick
   * under the top bar. Either way the root sets `--a63-app-view-top-bar-size`
   * and `--a63-app-view-bottom-size` to the bars' heights, so sticky content in
   * the page can sit between them without hard-coded offsets.
   */
  scroll?: AppViewScroll
  /**
   * The main region's element. With `scroll="region"` it is the scroll
   * container (for `scrollTo`, an IntersectionObserver root or scroll
   * restoration); with `scroll="document"` the document scrolls instead.
   */
  mainRef?: React.Ref<HTMLElement>
  /**
   * `window` (the default): a desktop window, the side panel from `md` up and
   * the tab bar on narrow screens only. `phone`: a phone app screen, edge to
   * edge, with no side panel and the tab bar always shown. It stamps
   * `data-a63-form-factor="phone"`, which sets phone-sized type and controls
   * (body 17px, 44px controls) for everything inside. While the on-screen
   * keyboard is up, the view ends above it and the tab bar steps aside, so a
   * docked composer stays in sight.
   */
  layout?: AppViewLayout
  /**
   * How a `window` is drawn. `inset` (the default): a padded window with the
   * side panel and the main region on rounded cards. `flush`: columns to the
   * window edges, split by borders. `phone` is always flush.
   */
  chrome?: AppViewChrome
  /**
   * The hairlines that split a flush view's top bar and docked bar from the
   * main region. `visible` (the default) draws them; `hidden` drops both, for a
   * screen whose bars sit on the page, such as onboarding.
   */
  barDividers?: AppViewBarDivider
  /** The bar across the top. It takes the top safe-area inset. */
  topBar?: React.ReactNode
  /**
   * Where the top bar runs in a `window`. `window` (the default): across the
   * whole window. `main`: over the main region and the aside only, so the rail
   * and the panel run the full height of the window.
   */
  topBarSpan?: AppViewTopBarSpan
  /** A narrow column before the side panel, such as an icon rail; from `md` up, windows only. */
  rail?: React.ReactNode
  /** The accessible name of the rail. Defaults to "Navigation". */
  railLabel?: string
  /**
   * The rail's width as a CSS length (4rem by default). It sets
   * `--a63-app-view-rail-width`, which a stylesheet can set too.
   */
  railWidth?: string
  /** A side panel beside the main region, hidden on phones. */
  panel?: React.ReactNode
  /** The accessible name of the side panel. Defaults to "Sidebar"; name it after what it holds. */
  panelLabel?: string
  /**
   * The side panel's width as a CSS length, such as `'12.5rem'` (18rem by
   * default). It sets `--a63-app-view-panel-width`, which a stylesheet can set too.
   */
  panelWidth?: string
  /**
   * Content floating over the main region, anchored to its bottom end and
   * above the docked bar, such as a scroll-to-bottom button. It does not scroll.
   */
  overlay?: React.ReactNode
  /**
   * A column after the main region, such as a thread or a details pane; from
   * `lg` up, windows only. Below `lg` it is not shown, so show its content
   * another way there, such as in a Sheet.
   */
  aside?: React.ReactNode
  /** The accessible name of the aside. Defaults to "Details". */
  asideLabel?: string
  /**
   * The aside's width as a CSS length (22rem by default). It sets
   * `--a63-app-view-aside-width`, which a stylesheet can set too.
   */
  asideWidth?: string
  /** A bar docked at the bottom, such as a player, a status bar or an action bar. */
  bottomBar?: React.ReactNode
  /** The accessible name of the docked bar's region. Defaults to "Bottom bar"; name it after what it holds, such as "Player". */
  bottomBarLabel?: string
  /** Bottom navigation, such as the tab-bar block. It takes the bottom safe-area inset. */
  tabBar?: React.ReactNode
  /**
   * Let people resize the side panel and the aside by dragging their edge, or
   * by focusing the edge and pressing the arrow keys (Shift for larger steps,
   * Home and End for the bounds). A double click returns the default width.
   * Windows only, where the column is shown.
   */
  resizable?: boolean
  /** Bounds of a resizable side panel, in CSS pixels. Defaults to 192 to 512. */
  panelMinWidth?: number
  panelMaxWidth?: number
  /** Bounds of a resizable aside, in CSS pixels. Defaults to 256 to 640. */
  asideMinWidth?: number
  asideMaxWidth?: number
  /** Remember dragged widths in localStorage under this key. */
  resizeStorageKey?: string
  /** Called with a column's new width in CSS pixels after each change. */
  onResize?: (side: AppViewResizeSide, width: number) => void
  /** Accessible names of the resize edges. Default "Resize sidebar" and "Resize details". */
  panelResizeLabel?: string
  asideResizeLabel?: string
}

/*
 * The frame of a full-window product view. Only the main region scrolls, and
 * each safe-area inset has one owner: the top bar takes the top one (with no
 * top bar, the main region's first block pads itself, so a hero can run under
 * the status bar); the tab bar takes the bottom one, else the docked bar,
 * else the main region; the root takes the inline ones.
 * For a dense product view (a table, an inbox, an admin dashboard), wrap it
 * in <UIProvider density="compact">.
 */
export function AppView({
  aside,
  asideLabel = 'Details',
  asideMaxWidth = 640,
  asideMinWidth = 256,
  asideResizeLabel = 'Resize details',
  asideWidth,
  barDividers = appViewContract.defaultBarDividers,
  bottomBar,
  bottomBarLabel = 'Bottom bar',
  children,
  chrome = appViewContract.defaultChrome,
  className,
  layout = appViewContract.defaultLayout,
  overlay,
  panel,
  onResize,
  panelLabel = 'Sidebar',
  panelMaxWidth = 512,
  panelMinWidth = 192,
  panelResizeLabel = 'Resize sidebar',
  panelWidth,
  rail,
  railLabel = 'Navigation',
  railWidth,
  resizable = false,
  resizeStorageKey,
  mainRef,
  ref,
  scroll = appViewContract.defaultScroll,
  style,
  tabBar,
  topBar,
  topBarSpan = appViewContract.defaultTopBarSpan,
  ...props
}: AppViewProps): React.ReactElement {
  const bottomInset = tabBar ? 'tab-bar' : bottomBar ? 'bottom-bar' : 'main'
  const isWindow = layout === 'window'
  const spansMain = isWindow && topBarSpan === 'main'
  const bounds = React.useMemo<Record<AppViewResizeSide, AppViewResizeBounds>>(
    () => ({
      panel: { min: panelMinWidth, max: panelMaxWidth },
      aside: { min: asideMinWidth, max: asideMaxWidth },
    }),
    [asideMaxWidth, asideMinWidth, panelMaxWidth, panelMinWidth]
  )
  const { widths: dragged, setWidth } = useAppViewWidths(
    resizable ? resizeStorageKey : undefined,
    bounds,
    onResize
  )
  const isDocument = scroll === 'document'
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const rootRefs = React.useMemo(() => mergeRefs(rootRef, ref), [ref])
  const barsKey = `${topBar ? 't' : ''}${bottomBar ? 'b' : ''}${tabBar ? 'n' : ''}${spansMain ? 's' : ''}`
  useAppViewBarSizes(rootRef, barsKey)
  useKeyboardInset(rootRef, { enabled: layout === 'phone' })
  const panelRef = React.useRef<HTMLElement | null>(null)
  const asideRef = React.useRef<HTMLElement | null>(null)
  const ids = React.useId()
  const panelId = `${ids}-panel`
  const asideId = `${ids}-aside`
  const panelSize = resizable && dragged.panel !== undefined ? `${dragged.panel}px` : panelWidth
  const asideSize = resizable && dragged.aside !== undefined ? `${dragged.aside}px` : asideWidth
  const widths = {
    ...(panelSize ? { '--a63-app-view-panel-width': panelSize } : {}),
    ...(railWidth ? { '--a63-app-view-rail-width': railWidth } : {}),
    ...(asideSize ? { '--a63-app-view-aside-width': asideSize } : {}),
  }
  const header = topBar ? <header data-slot="app-view-top-bar">{topBar}</header> : null
  const content = (
    <>
      <main data-slot="app-view-main" ref={mainRef} tabIndex={isDocument ? undefined : 0}>
        {children}
      </main>
      {overlay ? <div data-slot="app-view-overlay">{overlay}</div> : null}
      {aside && isWindow && resizable ? (
        <AppViewResizeHandle
          bounds={bounds.aside}
          columnRef={asideRef}
          controls={asideId}
          label={asideResizeLabel}
          onWidthChange={width => setWidth('aside', width)}
          side="aside"
          width={dragged.aside}
        />
      ) : null}
      {aside && isWindow ? (
        <aside
          aria-label={asideLabel}
          data-slot="app-view-aside"
          id={asideId}
          ref={asideRef}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll region takes focus so a keyboard can scroll it.
          tabIndex={0}
        >
          {aside}
        </aside>
      ) : null}
    </>
  )
  // Flush side columns are drawn on the sidebar surface, inset ones on the panel surface.
  const sideGround: Ground = chrome === 'flush' ? 'sidebar' : 'base'
  return (
    <div
      className={cn('a63-AppView', className)}
      data-a63-form-factor={layout === 'phone' ? 'phone' : undefined}
      data-aside={aside && isWindow ? '' : undefined}
      data-bar-dividers={barDividers === 'hidden' ? 'hidden' : undefined}
      data-bottom-inset={bottomInset}
      data-chrome={layout === 'phone' ? 'flush' : chrome}
      data-layout={layout}
      data-resizable={resizable && isWindow ? '' : undefined}
      data-scroll={scroll}
      data-slot="app-view"
      data-top-bar-span={isWindow ? topBarSpan : undefined}
      ref={rootRefs}
      style={Object.keys(widths).length ? { ...widths, ...style } : style}
      {...props}
    >
      {spansMain ? null : header}
      <div data-slot="app-view-body">
        {rail && isWindow ? (
          <aside
            aria-label={railLabel}
            data-a63-ground={sideGround}
            data-slot="app-view-rail"
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll region takes focus so a keyboard can scroll it.
            tabIndex={0}
          >
            {rail}
          </aside>
        ) : null}
        {panel && isWindow ? (
          <aside
            aria-label={panelLabel}
            data-a63-ground={sideGround}
            data-slot="app-view-panel"
            id={panelId}
            ref={panelRef}
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll region takes focus so a keyboard can scroll it.
            tabIndex={0}
          >
            {panel}
          </aside>
        ) : null}
        {panel && isWindow && resizable ? (
          <AppViewResizeHandle
            bounds={bounds.panel}
            columnRef={panelRef}
            controls={panelId}
            label={panelResizeLabel}
            onWidthChange={width => setWidth('panel', width)}
            side="panel"
            width={dragged.panel}
          />
        ) : null}
        {spansMain ? (
          <div data-slot="app-view-content">
            {header}
            <div data-slot="app-view-body">{content}</div>
          </div>
        ) : (
          content
        )}
      </div>
      {bottomBar ? (
        <section aria-label={bottomBarLabel} data-slot="app-view-bottom-bar">
          {bottomBar}
        </section>
      ) : null}
      {tabBar ? <div data-slot="app-view-tab-bar">{tabBar}</div> : null}
    </div>
  )
}

/*
 * Keeps --a63-app-view-top-bar-size and --a63-app-view-bottom-size on the root
 * equal to the heights of the top bar and of the bars docked at the bottom
 * (the docked bar plus the tab bar, where shown), so sticky content inside the
 * page can sit between them. The bars' content can change size, so it watches
 * them rather than reading a fixed value. A hidden bar (the tab bar of a window
 * from md up) measures 0.
 */
function useAppViewBarSizes(
  rootRef: React.RefObject<HTMLDivElement | null>,
  barsKey: string
): void {
  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || typeof ResizeObserver === 'undefined') {
      return
    }
    const measure = () => {
      const top = root.querySelector<HTMLElement>('[data-slot="app-view-top-bar"]')
      const docked = root.querySelector<HTMLElement>(':scope > [data-slot="app-view-bottom-bar"]')
      const tabs = root.querySelector<HTMLElement>(':scope > [data-slot="app-view-tab-bar"]')
      const tabsSize = tabs?.offsetHeight ?? 0
      root.style.setProperty('--a63-app-view-top-bar-size', `${top?.offsetHeight ?? 0}px`)
      root.style.setProperty('--a63-app-view-tab-bar-size', `${tabsSize}px`)
      root.style.setProperty(
        '--a63-app-view-bottom-size',
        `${(docked?.offsetHeight ?? 0) + tabsSize}px`
      )
    }
    const observer = new ResizeObserver(measure)
    for (const bar of root.querySelectorAll<HTMLElement>(
      '[data-slot="app-view-top-bar"], :scope > [data-slot="app-view-bottom-bar"], :scope > [data-slot="app-view-tab-bar"]'
    )) {
      observer.observe(bar)
    }
    measure()
    return () => observer.disconnect()
    // barsKey changes when a bar is added or removed, so the observer re-attaches.
  }, [rootRef, barsKey])
}
