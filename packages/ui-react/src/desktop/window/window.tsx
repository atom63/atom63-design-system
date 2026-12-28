'use client'

import type { PlatformConvention, WindowAction, WindowConvention } from '@atom63/ui-foundation'
import { platformConventions } from '@atom63/ui-foundation'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '../../components/context-menu'
import { useUIEnvironment } from '../../provider'
import * as React from 'react'

import { AppMenubar, type AppMenubarProps } from '../commands/app-menubar'
import { cn } from '../../lib/cn'

type WindowIconName = WindowAction | 'restore'

interface WindowContextValue {
  readonly active: boolean
  readonly convention: WindowConvention
  readonly maximized: boolean
  readonly menuBar: PlatformConvention['menuBar']
  readonly titleId: string
}

const WindowContext = React.createContext<WindowContextValue | null>(null)

function useWindowContext(part: string): WindowContextValue {
  const context = React.useContext(WindowContext)
  if (!context) throw new Error(`${part} must be inside Window`)
  return context
}

export interface WindowProps extends React.ComponentProps<'section'> {
  /** Whether this is the front window, the one that takes the keyboard. Set it on one window at a time. */
  active?: boolean
  /** Whether the window fills the screen: it loses its corners and shadow, and its control restores it. */
  maximized?: boolean
}

/**
 * The frame of an app on a desktop. Its controls, their side and order, and the title bar's menu
 * follow `UIProvider os`; its look follows the theme. Position, size and stacking are the caller's.
 */
export function Window({
  active = true,
  className,
  maximized = false,
  ...props
}: WindowProps): React.ReactElement {
  const { os } = useUIEnvironment()
  const { menuBar, window: convention } = platformConventions[os ?? 'macos']
  const titleId = React.useId()
  const context = React.useMemo(
    () => ({ active, convention, maximized, menuBar, titleId }),
    [active, convention, maximized, menuBar, titleId]
  )
  return (
    <WindowContext.Provider value={context}>
      <section
        aria-labelledby={titleId}
        className={cn('a63-Window', className)}
        data-control-style={convention.controls.style}
        data-inactive={active ? undefined : ''}
        data-maximized={maximized ? '' : undefined}
        data-sidebar={convention.sidebar}
        data-slot="window"
        {...props}
      />
    </WindowContext.Provider>
  )
}

const glyphPaths: Record<WindowConvention['controls']['style'], Record<WindowIconName, string>> = {
  traffic: {
    close: 'M2 2l8 8M10 2l-8 8',
    minimize: 'M1.5 6h9',
    maximize: 'M6 1.5v9M1.5 6h9',
    restore: 'M1.5 6h9',
  },
  caption: {
    close: 'M1 1l10 10M11 1L1 11',
    minimize: 'M1 6.5h10',
    maximize: 'M1.5 1.5h9v9h-9z',
    restore: 'M1.5 3.5h7v7h-7zM3.5 3.5v-2h7v7h-2',
  },
}

const stopPropagation = (event: React.SyntheticEvent): void => event.stopPropagation()

/** Runs a handler of the bar for the bar and its title, not for the app's controls in it or their popups. */
function onBarOnly<E extends React.SyntheticEvent>(
  handler: ((event: E) => void) | undefined
): (event: E) => void {
  return event => {
    const { currentTarget, target } = event
    if (!(target instanceof Element) || !currentTarget.contains(target)) return
    if (!target.closest('.a63-Window-actions, .a63-Window-leading, .a63-Window-sidebar-tool'))
      handler?.(event)
  }
}

/** The app's own controls in the bar. The window's menu, by secondary click or long press, belongs to the bar. */
function WindowTools(props: React.ComponentProps<'div'>): React.ReactElement {
  return <div onContextMenu={stopPropagation} onTouchStart={stopPropagation} {...props} />
}

export interface WindowTitleBarProps extends Omit<React.ComponentProps<'div'>, 'title'> {
  /** The name of the app or document, which also names the window. */
  title: React.ReactNode
  /** Draws the close control. */
  onClose?: () => void
  /** Draws the minimize control. */
  onMinimize?: () => void
  /** Draws the maximize control, which restores while the window is `maximized`, and answers a double click on the bar. */
  onMaximize?: () => void
  /** Your own signs for the controls. */
  icons?: Partial<Record<WindowIconName, React.ReactNode>>
  /** Translations of the controls' names. */
  labels?: Partial<Record<WindowIconName, string>>
  /** `toolbar` makes room for the app's tools: a taller bar with the title at the start. */
  variant?: 'title' | 'toolbar'
  /**
   * The tool that opens and closes a `WindowSidebar`. It sits over the end of a sidebar that runs behind the bar, and
   * before the other tools where the sidebar is closed or under the bar. It stays one element, so it keeps the focus.
   */
  sidebarTool?: React.ReactNode
  /** Tools before the title, such as back and forward. The title then sits at the start. */
  leading?: React.ReactNode
  /** Extra controls at the end of the bar, beside the window's own on a system that puts them there. */
  children?: React.ReactNode
}

/**
 * The bar a window is dragged by. Put your drag handlers on it: a press on a control, the window's
 * or one of `children`, does not reach them.
 */
export function WindowTitleBar({
  children,
  className,
  icons,
  labels,
  leading,
  onClose,
  onDoubleClick,
  onMaximize,
  onMinimize,
  onMouseDown,
  onPointerDown,
  sidebarTool,
  title,
  variant = 'title',
  ...props
}: WindowTitleBarProps): React.ReactElement {
  const { convention, maximized, titleId } = useWindowContext('WindowTitleBar')
  const names = { ...convention.labels, ...labels }
  const handlers: Record<WindowAction, (() => void) | undefined> = {
    close: onClose,
    maximize: onMaximize,
    minimize: onMinimize,
  }
  const actions = convention.controls.order.filter(action => handlers[action])

  const controls = actions.length > 0 && (
    <div
      className="a63-Window-controls"
      data-slot="window-controls"
      // A click that minimizes must not also reach a window that comes to the front when clicked.
      onClick={stopPropagation}
      onDoubleClick={stopPropagation}
      role="presentation"
      onMouseDown={stopPropagation}
      onPointerDown={stopPropagation}
      onTouchStart={stopPropagation}
    >
      {actions.map(action => {
        const icon = action === 'maximize' && maximized ? 'restore' : action
        const glyph = icons?.[icon] ?? (
          <svg fill="none" height="100%" stroke="currentColor" viewBox="0 0 12 12" width="100%">
            <path d={glyphPaths[convention.controls.style][icon]} />
          </svg>
        )
        return (
          <button
            aria-label={names[icon]}
            className="a63-Window-control"
            data-action={action}
            data-slot="window-control"
            key={action}
            onClick={handlers[action]}
            type="button"
          >
            <span aria-hidden="true" className="a63-Window-light">
              <span className="a63-Window-glyph">{glyph}</span>
            </span>
          </button>
        )
      })}
    </div>
  )

  const atStart = convention.controls.side === 'start'
  const bar = (
    <div
      className={cn('a63-Window-title-bar', className)}
      data-slot="window-title-bar"
      role="presentation"
      data-title-align={
        variant === 'toolbar' || leading || sidebarTool ? 'start' : convention.title
      }
      data-variant={variant}
      onDoubleClick={onBarOnly(event => {
        onDoubleClick?.(event)
        if (!event.defaultPrevented) onMaximize?.()
      })}
      onMouseDown={onBarOnly(onMouseDown)}
      onPointerDown={onBarOnly(onPointerDown)}
      {...props}
    >
      {((atStart && controls) || sidebarTool) && (
        <div className="a63-Window-start">
          {atStart && controls}
          {sidebarTool && (
            <WindowTools className="a63-Window-sidebar-tool">{sidebarTool}</WindowTools>
          )}
        </div>
      )}
      <div className="a63-Window-heading">
        {leading && <WindowTools className="a63-Window-leading">{leading}</WindowTools>}
        <div className="a63-Window-title" data-slot="window-title" id={titleId}>
          {title}
        </div>
        {children && <WindowTools className="a63-Window-actions">{children}</WindowTools>}
      </div>
      {!atStart && controls}
    </div>
  )

  if (!convention.titleBarMenu || actions.length === 0) return bar
  return (
    <ContextMenu>
      <ContextMenuTrigger render={bar} />
      <ContextMenuContent onClick={stopPropagation}>
        {onMaximize && (
          <ContextMenuItem disabled={!maximized} onClick={onMaximize}>
            {names.restore}
          </ContextMenuItem>
        )}
        {onMinimize && <ContextMenuItem onClick={onMinimize}>{names.minimize}</ContextMenuItem>}
        {onMaximize && (
          <ContextMenuItem disabled={maximized} onClick={onMaximize}>
            {names.maximize}
          </ContextMenuItem>
        )}
        {onClose && (
          <>
            {(onMinimize || onMaximize) && <ContextMenuSeparator />}
            <ContextMenuItem onClick={onClose}>{names.close}</ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}

export interface WindowMenubarProps extends AppMenubarProps {
  /** A class for the strip the menus sit in. */
  className?: string
}

/**
 * The app's menus, in the window under its title bar on a system that keeps them there. Where the
 * system keeps them at the top of the screen it draws nothing, and the desktop draws an `AppMenubar`.
 */
export function WindowMenubar({
  className,
  ...props
}: WindowMenubarProps): React.ReactElement | null {
  const { active, menuBar } = useWindowContext('WindowMenubar')
  if (menuBar.place !== 'window' || props.menus.length === 0) return null
  return (
    <div className={cn('a63-Window-menu-bar', className)} data-slot="window-menu-bar">
      <AppMenubar {...props} active={props.active ?? active} />
    </div>
  )
}

/**
 * The places of an app, beside its body. It runs the height of the window behind the title bar, or
 * sits under it, as the system does. Put it between the title bar and the body.
 */
export function WindowSidebar({
  children,
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div className={cn('a63-Window-sidebar', className)} data-slot="window-sidebar" {...props}>
      <div className="a63-Window-sidebar-content">{children}</div>
    </div>
  )
}

/** The app or document inside the window. It scrolls on its own. */
export function WindowBody({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return <div className={cn('a63-Window-body', className)} data-slot="window-body" {...props} />
}
