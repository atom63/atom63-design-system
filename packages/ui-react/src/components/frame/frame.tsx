'use client'

import {
  type FrameBorder,
  type FramePanelSurface,
  type FrameTray,
  type FrameVariant,
  frameContract,
  resolveFrameChrome,
} from '@atom63/ui-foundation'
import type * as React from 'react'
import { createContext, useContext } from 'react'

import { cn } from '../../lib/cn'
import { groundOf } from '../../lib/ground'

/*
 * Frame — OS-style window/flyout chrome. Faithful port of prod @atom63/ui frame.tsx.
 *
 *   <Frame variant="muted-card">
 *     <FrameHeader>…</FrameHeader>
 *     <FramePanel>…</FramePanel>   ← inherits the panel surface from Frame
 *     <FrameFooter>…</FrameFooter>
 *   </Frame>
 *
 * Chrome is tray (outer) + panel (inner). Presets cover common surface pairs;
 * override with `tray` / `panel`. The tray is a well: it draws the frame's one
 * edge, and its panels separate from it by fill, never by a ring of their own
 * (composition policy `no-nested-outlines`). `border` (off | subtle | strong)
 * rings a `card` or `background` tray; a muted tray's fill is already its edge and takes
 * no ring. A panel takes a ring only from its own `border`.
 * Styling keys off data-frame-tray / data-frame-surface / data-frame-border
 * (see frame.css), matching prod's shared data-frame-* hook vocabulary — no cva.
 */

interface FrameChrome {
  panel: FramePanelSurface
}

const FrameChromeContext = createContext<FrameChrome>({
  panel: 'background',
})

export interface FrameProps extends React.ComponentProps<'div'> {
  /** Named tray+panel pair. Default `muted-background`. */
  variant?: FrameVariant
  /** Outer tray surface; overrides `variant` tray. */
  tray?: FrameTray
  /** Default panel surface for nested `FramePanel`s; overrides `variant` panel. */
  panel?: FramePanelSurface
  /** Ring weight for the tray. Default `off`: the tray's fill is its edge. It rings a
   * `card` or `background` tray; a `muted` tray keeps its fill as the one edge. */
  border?: FrameBorder
}

export function Frame({
  className,
  variant,
  tray,
  panel,
  border,
  ...props
}: FrameProps): React.ReactElement {
  const chrome = resolveFrameChrome({ variant, tray, panel, border })

  return (
    <FrameChromeContext.Provider value={{ panel: chrome.panel }}>
      <div
        className={cn('a63-Frame', className)}
        data-a63-ground={groundOf(chrome.tray)}
        data-frame-border={chrome.border}
        data-frame-panel={chrome.panel}
        data-frame-tray={chrome.tray}
        data-slot="frame"
        data-variant={variant ?? frameContract.defaultVariant}
        {...props}
      />
    </FrameChromeContext.Provider>
  )
}

export interface FramePanelProps extends React.ComponentProps<'div'> {
  /** Override the Frame's default panel surface for this panel only. */
  surface?: FramePanelSurface
  /** A ring on this panel only. Default `off`: a panel separates from the tray by fill. */
  border?: FrameBorder
}

export function FramePanel({
  className,
  surface,
  border,
  ...props
}: FramePanelProps): React.ReactElement {
  const chrome = useContext(FrameChromeContext)
  const resolvedSurface = surface ?? chrome.panel
  const resolvedBorder = border ?? 'off'

  return (
    <div
      className={cn('a63-Frame-panel', className)}
      data-a63-ground={groundOf(resolvedSurface)}
      data-frame-border={resolvedBorder}
      data-frame-surface={resolvedSurface}
      data-slot="frame-panel"
      {...props}
    />
  )
}

// A div, not <header>: outside a sectioning element a header is a page
// banner landmark, and a page with two frames would announce two banners.
export function FrameHeader({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div className={cn('a63-Frame-header', className)} data-slot="frame-panel-header" {...props} />
  )
}

export function FrameTitle({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div className={cn('a63-Frame-title', className)} data-slot="frame-panel-title" {...props} />
  )
}

export function FrameDescription({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('a63-Frame-description', className)}
      data-slot="frame-panel-description"
      {...props}
    />
  )
}

// A div, not <footer>, for the same reason as FrameHeader (contentinfo).
export function FrameFooter({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div className={cn('a63-Frame-footer', className)} data-slot="frame-panel-footer" {...props} />
  )
}
