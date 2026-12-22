'use client'

import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { Button } from '../../components/button'
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from '../../components/frame'
import { Kbd } from '../../components/kbd'
import { ScrollArea } from '../../components/scroll-area'
import { ATOM63_FLYOUT_TRANSITION_CSS } from '../../lib/motion'
import { AppearancePanel } from './appearance-panel'
import type { AppearanceSectionId } from './appearance-panel'
import type { PersonalizationController } from '../core/types'
import { cn } from '../../lib/cn'

const DEFAULT_SHORTCUT_LABEL = 'Cmd+,'

export interface AppearanceMenuProps {
  /**
   * Offer the `Auto` primary, which takes its color from the host's wallpaper.
   * Turn it off on a page with no wallpaper, where Auto would only repeat the default blue.
   */
  autoBrand?: boolean
  className?: string
  closeLabel?: string
  controller: PersonalizationController
  defaultOpen?: boolean
  description?: string
  enableShortcut?: boolean
  ignoreOutsideSelector?: string
  onOpenChange?: (open: boolean) => void
  open?: boolean
  panelClassName?: string
  resetLabel?: string
  /** Allow-list of appearance sections to render in the panel body. */
  sections?: readonly AppearanceSectionId[]
  shortcutLabel?: string
  showTrigger?: boolean
  title?: string
  triggerLabel?: string
}

export interface AppearanceMenuTriggerProps extends Omit<
  ComponentProps<typeof Button>,
  'aria-expanded' | 'aria-haspopup' | 'onClick'
> {
  label?: string
  onOpenChange: (open: boolean) => void
  open: boolean
  shortcutLabel?: string
}

/**
 * Floating appearance flyout — the menu wrapper around {@link AppearancePanel}.
 * Opens bottom-right (portal), toggled by a trigger button and/or the `Cmd+,`
 * shortcut. Web apps typically render it with `showTrigger={false}` and rely on
 * the shortcut; OS shells embed the bare `AppearancePanel` in a settings surface
 * instead.
 */
export function AppearanceMenu({
  autoBrand,
  className,
  closeLabel = 'Close preferences',
  controller,
  defaultOpen = false,
  description = 'Tune the interface without leaving the page.',
  enableShortcut = true,
  ignoreOutsideSelector,
  onOpenChange,
  open,
  panelClassName,
  resetLabel = 'Reset all',
  sections,
  shortcutLabel = DEFAULT_SHORTCUT_LABEL,
  showTrigger = true,
  title = 'Preferences',
  triggerLabel = 'Preferences',
}: AppearanceMenuProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const [renderOpen, setRenderOpen] = useState(defaultOpen)
  const [visible, setVisible] = useState(defaultOpen)
  const [reduceMotion, setReduceMotion] = useState(false)
  const isControlled = open !== undefined
  const isOpen = open ?? internalOpen

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(nextOpen)
      }
      onOpenChange?.(nextOpen)
    },
    [isControlled, onOpenChange]
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = () => setReduceMotion(query.matches)
    handleChange()
    query.addEventListener('change', handleChange)
    return () => query.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    if (isOpen) {
      setRenderOpen(true)
      const frame = window.requestAnimationFrame(() => setVisible(true))
      return () => window.cancelAnimationFrame(frame)
    }
    setVisible(false)
    if (reduceMotion) {
      setRenderOpen(false)
      return
    }
    const timeout = window.setTimeout(
      () => setRenderOpen(false),
      ATOM63_FLYOUT_TRANSITION_CSS.durationMs
    )
    return () => window.clearTimeout(timeout)
  }, [isOpen, reduceMotion])

  useEffect(() => {
    if (!(enableShortcut && typeof window !== 'undefined')) {
      return
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === ',') {
        event.preventDefault()
        setOpen(!isOpen)
        return
      }
      if (event.key === 'Escape' && isOpen) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enableShortcut, isOpen, setOpen])

  useEffect(() => {
    if (!(isOpen && typeof document !== 'undefined')) {
      return
    }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) {
        return
      }
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target) ||
        (ignoreOutsideSelector &&
          target instanceof Element &&
          target.closest(ignoreOutsideSelector))
      ) {
        return
      }
      setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [ignoreOutsideSelector, isOpen, setOpen])

  const menu =
    (isOpen || renderOpen) && typeof document !== 'undefined'
      ? createPortal(
          <div
            aria-labelledby={titleId}
            className="a63-AppearanceMenu fixed"
            data-slot="appearance-menu-popover"
            data-state={visible ? 'open' : 'closed'}
            ref={panelRef}
            role="dialog"
          >
            <Frame className={cn('a63-AppearanceMenu-frame flex flex-col', panelClassName)}>
              <FramePanel className="a63-AppearanceMenu-panel flex min-h-0 flex-1 flex-col overflow-hidden">
                <FrameHeader className="a63-AppearanceMenu-header flex-row items-start justify-between">
                  <div className="min-w-0">
                    <FrameTitle aria-level={2} id={titleId} role="heading">
                      {title}
                    </FrameTitle>
                    {description ? <FrameDescription>{description}</FrameDescription> : null}
                  </div>
                  <Button
                    aria-label={closeLabel}
                    className="a63-AppearanceMenu-close shrink-0"
                    onClick={() => setOpen(false)}
                    size="icon-sm"
                    tone="muted"
                    type="button"
                    variant="ghost"
                  >
                    <X aria-hidden />
                  </Button>
                </FrameHeader>

                <ScrollArea
                  className="a63-AppearanceMenu-scroll overflow-hidden"
                  orientation="vertical"
                  scrollFade
                  showScrollbarOnHover
                >
                  <div className="a63-AppearanceMenu-body">
                    <AppearancePanel
                      autoBrand={autoBrand}
                      controller={controller}
                      sections={sections}
                    />
                  </div>
                </ScrollArea>
              </FramePanel>

              <FrameFooter className="a63-AppearanceMenu-footer flex items-center justify-between">
                <Kbd>{shortcutLabel}</Kbd>
                <Button onClick={controller.reset} size="sm" type="button" variant="secondary">
                  {resetLabel}
                </Button>
              </FrameFooter>
            </Frame>
          </div>,
          document.body
        )
      : null

  return (
    <>
      {showTrigger ? (
        <AppearanceMenuTrigger
          className={className}
          label={triggerLabel}
          onOpenChange={setOpen}
          open={isOpen}
          ref={triggerRef}
          shortcutLabel={shortcutLabel}
        />
      ) : null}
      {menu}
    </>
  )
}

export function AppearanceMenuTrigger({
  label = 'Preferences',
  onKeyDown,
  onOpenChange,
  open,
  shortcutLabel = DEFAULT_SHORTCUT_LABEL,
  ...props
}: AppearanceMenuTriggerProps) {
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) {
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      onOpenChange(true)
    }
  }

  return (
    <Button
      aria-expanded={open}
      aria-haspopup="dialog"
      data-slot="appearance-menu-trigger"
      onClick={() => onOpenChange(!open)}
      onKeyDown={handleKeyDown}
      size="sm"
      type="button"
      variant="ghost"
      {...props}
    >
      <span>{label}</span>
      <Kbd className="a63-AppearanceMenu-trigger-shortcut">{shortcutLabel}</Kbd>
    </Button>
  )
}
