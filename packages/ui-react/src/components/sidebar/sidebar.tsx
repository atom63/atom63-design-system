'use client'

import {
  type SidebarCollapsible,
  type SidebarInsetScroll,
  type SidebarMenuButtonSize,
  type SidebarMenuButtonTone,
  type SidebarMenuButtonVariant,
  type SidebarMenuSubButtonSize,
  type SidebarSide,
  type SidebarState,
  type SidebarVariant,
  sidebarContract,
} from '@atom63/ui-foundation'
import { useDirection } from '@base-ui/react/direction-provider'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { PanelLeft } from 'lucide-react'
import * as React from 'react'

import { cn } from '../../lib/cn'
import type { Ground } from '../../lib/ground'
import { useUILabels } from '../../labels'
import { Button } from '../button'
import { Input } from '../input'
import { Separator } from '../separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../sheet'
import { Skeleton } from '../skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip'

/*
 * Sidebar — a collapsible app-shell navigation panel. Faithful port of prod
 * @atom63/ui sidebar.tsx: every part (Provider/Trigger/Rail/Inset/Input/Header/
 * Footer/Content/Group/GroupLabel/GroupAction/GroupContent/Menu/MenuItem/
 * MenuButton/MenuAction/MenuBadge/MenuSkeleton/MenuSub/MenuSubItem/MenuSubButton/
 * Separator) + the useSidebar hook survive, and so does the behavior: cookie
 * persistence, the Cmd/Ctrl-B keyboard shortcut, and the mobile Sheet drawer.
 *
 * Chrome is restyled from Tailwind/shadcn utilities to `.a63-Sidebar-*` recipe
 * classes reading --a63-* tokens (see sidebar.css). A part draws as
 * another element through Base UI's `render`.
 */

const SIDEBAR_COOKIE_NAME = 'sidebar_state'
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = '16rem'
const SIDEBAR_WIDTH_MOBILE = '18rem'
const SIDEBAR_WIDTH_ICON = '3rem'
const SIDEBAR_KEYBOARD_SHORTCUT = 'b'
const MOBILE_BREAKPOINT = 768

/* Inlined from prod @atom63/ui use-is-mobile — a 768px matchMedia hook. Kept
 * local so Sidebar stays self-contained (the DS has no shared hooks barrel). */
function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener('change', onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return !!isMobile
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])') !==
      null
  )
}

/* The children a part passes to useRender. Base UI hands a component's children
   to its render element, so a childless render element (or a render function)
   gets them. A render element that brings its own children keeps them. */
function renderChildren(
  render: useRender.ComponentProps<'button'>['render'],
  children: React.ReactNode
): React.ReactNode {
  if (render) {
    if (React.isValidElement<{ children?: React.ReactNode }>(render)) {
      return render.props.children == null ? children : undefined
    }
    return children
  }
  return children
}

export type SidebarContextProps = {
  state: SidebarState
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar(): SidebarContextProps {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.')
  }

  return context
}

export type SidebarProviderProps = React.ComponentProps<'div'> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Key that toggles the sidebar with Cmd/Ctrl. `false` turns the shortcut off. */
  keyboardShortcut?: string | false
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  keyboardShortcut = SIDEBAR_KEYBOARD_SHORTCUT,
  className,
  style,
  children,
  ...props
}: SidebarProviderProps): React.ReactElement {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)

  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === 'function' ? value(open) : value
      if (setOpenProp) {
        setOpenProp(openState)
      }
      if (openProp === undefined) {
        _setOpen(openState)
        // A controlled sidebar persists its own state; only the uncontrolled one writes the cookie.
        // eslint-disable-next-line react-compiler/react-compiler -- Sidebar preference persists at the user-action boundary.
        document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
      }
    },
    [setOpenProp, openProp, open]
  )

  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile(o => !o) : setOpen(o => !o)
  }, [isMobile, setOpen])

  React.useEffect(() => {
    if (keyboardShortcut === false) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== keyboardShortcut || !(event.metaKey || event.ctrlKey)) return
      // Leave the shortcut to text fields and rich-text editors (Cmd/Ctrl+B is bold there).
      if (isEditableTarget(event.target)) return
      event.preventDefault()
      toggleSidebar()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [keyboardShortcut, toggleSidebar])

  const state: SidebarState = open ? 'expanded' : 'collapsed'

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        className={cn('a63-Sidebar-wrapper', className)}
        data-slot="sidebar-wrapper"
        style={
          {
            '--sidebar-width': SIDEBAR_WIDTH,
            '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

export type SidebarProps = React.ComponentProps<'div'> & {
  /**
   * The column's landmark, so nothing in it sits outside one. A `region` holds a `nav` of your own
   * and nests in any landmark. Pass `navigation` when the column is only links, or `none` when it
   * already sits in a landmark or everything in it does. The phone sheet is a dialog instead.
   * @default 'region'
   */
  role?: React.AriaRole
  /** Names the landmark and titles the phone sheet. Name each sidebar when a page has two. @default 'Sidebar' */
  'aria-label'?: string
  /** The edge it sits on, logically: 'left' is the inline start (the right under dir="rtl"). */
  side?: SidebarSide
  /** `plain` drops the fill and the divider, so the column reads as part of the page, as a docs navigation does. @default 'sidebar' */
  variant?: SidebarVariant
  collapsible?: SidebarCollapsible
  dir?: React.ComponentProps<typeof SheetContent>['dir']
  /** The phone sheet's accessible title, read when it opens. @default the `aria-label` */
  mobileTitle?: string
  /** The phone sheet's accessible description. */
  mobileDescription?: string
}

function Sidebar({
  side = sidebarContract.defaultSide,
  variant = sidebarContract.defaultVariant,
  collapsible = sidebarContract.defaultCollapsible,
  className,
  children,
  dir,
  mobileTitle,
  mobileDescription = 'Displays the mobile sidebar.',
  role = 'region',
  'aria-label': ariaLabel,
  ...props
}: SidebarProps): React.ReactElement {
  const labels = useUILabels()
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()
  // The sheet's sides are physical, so a start-side sidebar opens from the right under RTL.
  const direction = useDirection()
  const isRtl = (dir ?? direction) === 'rtl'
  // A plain column has no fill, so its controls keep the ground of the page around it.
  const ground: Ground | undefined = variant === 'plain' ? undefined : 'sidebar'
  const sheetSide = isRtl ? (side === 'left' ? 'right' : 'left') : side
  const isLandmark = role !== 'none' && role !== 'presentation'
  const landmark = {
    role,
    'aria-label':
      ariaLabel ??
      (isLandmark && !props['aria-labelledby'] ? (mobileTitle ?? labels.sidebar) : undefined),
  }

  if (collapsible === 'none') {
    return (
      <div
        className={cn('a63-Sidebar', 'a63-Sidebar--static', className)}
        data-a63-ground={ground}
        data-collapsible="none"
        data-side={side}
        data-slot="sidebar"
        data-state="expanded"
        data-variant={variant}
        {...landmark}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Sheet onOpenChange={setOpenMobile} open={openMobile} {...props}>
        <SheetContent
          className="a63-Sidebar-mobile"
          data-mobile="true"
          data-sidebar="sidebar"
          data-slot="sidebar"
          dir={dir}
          showCloseButton={false}
          side={sheetSide}
          style={
            {
              '--sidebar-width': SIDEBAR_WIDTH_MOBILE,
            } as React.CSSProperties
          }
        >
          <SheetHeader className="a63-Sidebar-sr-only">
            <SheetTitle>{mobileTitle ?? ariaLabel ?? labels.sidebar}</SheetTitle>
            <SheetDescription>{mobileDescription}</SheetDescription>
          </SheetHeader>
          <div className="a63-Sidebar-mobile-inner" data-a63-ground={ground}>
            {children}
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      className="a63-Sidebar-root"
      data-collapsible={state === 'collapsed' ? collapsible : ''}
      data-side={side}
      data-slot="sidebar"
      data-state={state}
      data-variant={variant}
    >
      <div className="a63-Sidebar-gap" data-slot="sidebar-gap" />
      <div
        className={cn('a63-Sidebar-container', className)}
        data-side={side}
        data-slot="sidebar-container"
        // Off-screen while collapsed: keep its links out of the tab order and
        // the accessibility tree.
        inert={state === 'collapsed' && collapsible === 'offcanvas'}
        {...landmark}
        {...props}
      >
        <div
          className="a63-Sidebar-inner"
          data-a63-ground={ground}
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export type SidebarTriggerProps = React.ComponentProps<typeof Button> & {
  /** The button's accessible name. */
  label?: string
}

function SidebarTrigger({
  className,
  label,
  onClick,
  ...props
}: SidebarTriggerProps): React.ReactElement {
  const labels = useUILabels()
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      className={cn('a63-Sidebar-trigger', className)}
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      onClick={event => {
        onClick?.(event)
        if (!event.defaultPrevented) toggleSidebar()
      }}
      size="icon-sm"
      variant="ghost"
      {...props}
    >
      <PanelLeft aria-hidden="true" />
      <span className="a63-Sidebar-sr-only">{label ?? labels.toggleSidebar}</span>
    </Button>
  )
}

function SidebarRail({ className, ...props }: React.ComponentProps<'button'>): React.ReactElement {
  const labels = useUILabels()
  const { toggleSidebar } = useSidebar()

  return (
    <button
      aria-label={labels.toggleSidebar}
      className={cn('a63-Sidebar-rail', className)}
      data-sidebar="rail"
      data-slot="sidebar-rail"
      onClick={toggleSidebar}
      tabIndex={-1}
      title={labels.toggleSidebar}
      type="button"
      {...props}
    />
  )
}

export type SidebarInsetProps = React.ComponentProps<'main'> & {
  /**
   * What scrolls. `document` (the default): the page does, and the content area grows with its
   * content. `region`: from the `md` step up the content area is as tall as the window and scrolls
   * inside itself, as in a desktop app; beside a `variant="inset"` sidebar it is a panel with an
   * edge. Its `ref` is then the scroll container. Below `md` the page still scrolls. Needs to be a
   * direct child of `SidebarProvider`, which sets the height: `100svh`, or your own `style.height`.
   */
  scroll?: SidebarInsetScroll
}

function SidebarInset({
  className,
  scroll = sidebarContract.defaultInsetScroll,
  ...props
}: SidebarInsetProps): React.ReactElement {
  // Not useSidebar, which throws: a content area outside a provider is still a plain main.
  const isMobile = React.useContext(SidebarContext)?.isMobile ?? false
  const scrollsItself = scroll === 'region'
  return (
    <main
      className={cn('a63-Sidebar-inset', className)}
      data-scroll={scrollsItself ? scroll : undefined}
      data-slot="sidebar-inset"
      // A scroll region takes focus so a keyboard can scroll it.
      tabIndex={scrollsItself && !isMobile ? 0 : undefined}
      {...props}
    />
  )
}

function SidebarInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>): React.ReactElement {
  return (
    <Input
      className={cn('a63-Sidebar-input', className)}
      data-sidebar="input"
      data-slot="sidebar-input"
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('a63-Sidebar-header', className)}
      data-sidebar="header"
      data-slot="sidebar-header"
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('a63-Sidebar-footer', className)}
      data-sidebar="footer"
      data-slot="sidebar-footer"
      {...props}
    />
  )
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>): React.ReactElement {
  return (
    <Separator
      className={cn('a63-Sidebar-separator', className)}
      data-sidebar="separator"
      data-slot="sidebar-separator"
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('a63-Sidebar-content', className)}
      data-sidebar="content"
      data-slot="sidebar-content"
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('a63-Sidebar-group', className)}
      data-sidebar="group"
      data-slot="sidebar-group"
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className,
  render,
  children,
  ...props
}: useRender.ComponentProps<'div'> & React.ComponentProps<'div'>): React.ReactElement {
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        className: cn('a63-Sidebar-group-label', className),
        'data-sidebar': 'group-label',
        'data-slot': 'sidebar-group-label',
        children: renderChildren(render, children),
      } as React.ComponentProps<'div'>,
      props
    ),
    render,
    state: {
      slot: 'sidebar-group-label',
      sidebar: 'group-label',
    },
  })
}

function SidebarGroupAction({
  className,
  render,
  children,
  ...props
}: useRender.ComponentProps<'button'> & React.ComponentProps<'button'>): React.ReactElement {
  return useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        className: cn('a63-Sidebar-group-action', className),
        'data-sidebar': 'group-action',
        'data-slot': 'sidebar-group-action',
        children: renderChildren(render, children),
        type: 'button',
      } as React.ComponentProps<'button'>,
      props
    ),
    render,
    state: {
      slot: 'sidebar-group-action',
      sidebar: 'group-action',
    },
  })
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('a63-Sidebar-group-content', className)}
      data-sidebar="group-content"
      data-slot="sidebar-group-content"
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<'ul'>): React.ReactElement {
  return (
    <ul
      className={cn('a63-Sidebar-menu', className)}
      data-sidebar="menu"
      data-slot="sidebar-menu"
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<'li'>): React.ReactElement {
  return (
    <li
      className={cn('a63-Sidebar-menu-item', className)}
      data-sidebar="menu-item"
      data-slot="sidebar-menu-item"
      {...props}
    />
  )
}

export type SidebarMenuButtonProps = useRender.ComponentProps<'button'> &
  React.ComponentProps<'button'> & {
    isActive?: boolean
    variant?: SidebarMenuButtonVariant
    size?: SidebarMenuButtonSize
    /**
     * How the active state (`isActive`) is coloured. `neutral` (the default) is the
     * hover plate with primary text; `accent` is a light primary wash with accent text.
     */
    tone?: SidebarMenuButtonTone
    tooltip?: string | React.ComponentProps<typeof TooltipContent>
  }

function SidebarMenuButton({
  render,
  children,
  isActive = false,
  variant = sidebarContract.defaultMenuButtonVariant,
  size = sidebarContract.defaultMenuButtonSize,
  tone = sidebarContract.defaultMenuButtonTone,
  tooltip,
  className,
  ...props
}: SidebarMenuButtonProps): React.ReactElement {
  const { isMobile, state } = useSidebar()
  const button = useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        'aria-current': isActive ? 'page' : undefined,
        className: cn('a63-Sidebar-menu-button', className),
        'data-active': isActive,
        'data-sidebar': 'menu-button',
        'data-size': size,
        'data-slot': 'sidebar-menu-button',
        'data-tone': tone,
        'data-variant': variant,
        children: renderChildren(render, children),
        type: 'button',
      } as React.ComponentProps<'button'>,
      props
    ),
    render,
    state: {
      slot: 'sidebar-menu-button',
      sidebar: 'menu-button',
      size,
      active: isActive,
    },
  })

  if (!tooltip) {
    return button
  }

  let tooltipProps: React.ComponentProps<typeof TooltipContent>
  if (typeof tooltip === 'string') {
    tooltipProps = {
      children: tooltip,
    }
  } else {
    tooltipProps = tooltip
  }

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent
        align="center"
        hidden={state !== 'collapsed' || isMobile}
        side="inline-end"
        {...tooltipProps}
      />
    </Tooltip>
  )
}

export type SidebarMenuRowProps = React.ComponentProps<'div'> & {
  size?: SidebarMenuButtonSize
}

/**
 * A static row in a sidebar menu: laid out like `SidebarMenuButton` (an icon
 * or avatar, then text) but not interactive, for a signed-in user or a status
 * line with no action. In the icon rail it collapses as the button does: only
 * its icon or avatar shows, and its text stays readable to assistive
 * technology.
 */
function SidebarMenuRow({
  className,
  size = sidebarContract.defaultMenuButtonSize,
  ...props
}: SidebarMenuRowProps): React.ReactElement {
  return (
    <div
      className={cn('a63-Sidebar-menu-row', className)}
      data-sidebar="menu-row"
      data-size={size}
      data-slot="sidebar-menu-row"
      {...props}
    />
  )
}

function SidebarMenuAction({
  className,
  render,
  children,
  showOnHover = false,
  ...props
}: useRender.ComponentProps<'button'> &
  React.ComponentProps<'button'> & {
    showOnHover?: boolean
  }): React.ReactElement {
  return useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        className: cn(
          'a63-Sidebar-menu-action',
          showOnHover && 'a63-Sidebar-menu-action--hover',
          className
        ),
        'data-sidebar': 'menu-action',
        'data-slot': 'sidebar-menu-action',
        children: renderChildren(render, children),
        type: 'button',
      } as React.ComponentProps<'button'>,
      props
    ),
    render,
    state: {
      slot: 'sidebar-menu-action',
      sidebar: 'menu-action',
    },
  })
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('a63-Sidebar-menu-badge', className)}
      data-sidebar="menu-badge"
      data-slot="sidebar-menu-badge"
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<'div'> & {
  showIcon?: boolean
}): React.ReactElement {
  const id = React.useId()
  const width = React.useMemo(() => {
    const hash = Array.from(id).reduce((total, character) => total + character.charCodeAt(0), 0)
    return `${50 + (hash % 40)}%`
  }, [id])

  return (
    <div
      className={cn('a63-Sidebar-menu-skeleton', className)}
      data-sidebar="menu-skeleton"
      data-slot="sidebar-menu-skeleton"
      {...props}
    >
      {showIcon && (
        <Skeleton className="a63-Sidebar-menu-skeleton-icon" data-sidebar="menu-skeleton-icon" />
      )}
      <Skeleton
        className="a63-Sidebar-menu-skeleton-text"
        data-sidebar="menu-skeleton-text"
        style={
          {
            '--skeleton-width': width,
          } as React.CSSProperties
        }
      />
    </div>
  )
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<'ul'>): React.ReactElement {
  return (
    <ul
      className={cn('a63-Sidebar-menu-sub', className)}
      data-sidebar="menu-sub"
      data-slot="sidebar-menu-sub"
      {...props}
    />
  )
}

function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<'li'>): React.ReactElement {
  return (
    <li
      className={cn('a63-Sidebar-menu-sub-item', className)}
      data-sidebar="menu-sub-item"
      data-slot="sidebar-menu-sub-item"
      {...props}
    />
  )
}

export type SidebarMenuSubButtonProps = useRender.ComponentProps<'a'> &
  React.ComponentProps<'a'> & {
    size?: SidebarMenuSubButtonSize
    isActive?: boolean
    /**
     * How the active state (`isActive`) is coloured. `neutral` (the default) is the
     * hover plate with primary text; `accent` is a light primary wash with accent text.
     */
    tone?: SidebarMenuButtonTone
  }

function SidebarMenuSubButton({
  render,
  children,
  size = sidebarContract.defaultMenuSubButtonSize,
  isActive = false,
  tone = sidebarContract.defaultMenuButtonTone,
  className,
  ...props
}: SidebarMenuSubButtonProps): React.ReactElement {
  return useRender({
    defaultTagName: 'a',
    props: mergeProps<'a'>(
      {
        'aria-current': isActive ? 'page' : undefined,
        className: cn('a63-Sidebar-menu-sub-button', className),
        'data-active': isActive,
        'data-sidebar': 'menu-sub-button',
        'data-size': size,
        'data-slot': 'sidebar-menu-sub-button',
        'data-tone': tone,
        children: renderChildren(render, children),
      } as React.ComponentProps<'a'>,
      props
    ),
    render,
    state: {
      slot: 'sidebar-menu-sub-button',
      sidebar: 'menu-sub-button',
      size,
      active: isActive,
    },
  })
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuRow,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
