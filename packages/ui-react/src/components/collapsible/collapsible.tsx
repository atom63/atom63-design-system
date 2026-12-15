'use client'

import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible'
import { ChevronDown } from 'lucide-react'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'

/*
 * Collapsible — an expandable content section with an animated height reveal
 * (Base UI Collapsible). Faithful to prod @atom63/ui: same parts
 * (Root/Trigger/Content). The prod trigger slot helper is replaced by Base UI's
 * native `render` prop (DS convention) — pass `render={<button …/>}` where the
 * app previously used `asChild`. Chrome is left to the consumer; the recipe only
 * drives the Base UI --collapsible-panel-height reveal.
 */

export type CollapsibleProps = CollapsiblePrimitive.Root.Props
export type CollapsibleTriggerProps = CollapsiblePrimitive.Trigger.Props
export type CollapsibleContentProps = CollapsiblePrimitive.Panel.Props

export function Collapsible({ className, ...props }: CollapsibleProps): React.ReactElement {
  return (
    <CollapsiblePrimitive.Root
      className={cn('a63-Collapsible', className)}
      data-slot="collapsible"
      {...props}
    />
  )
}

export function CollapsibleTrigger({
  className,
  ...props
}: CollapsibleTriggerProps): React.ReactElement {
  return (
    <CollapsiblePrimitive.Trigger
      className={cn('a63-Collapsible-trigger', className)}
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

export function CollapsibleIndicator({
  children,
  className,
  ...props
}: React.ComponentProps<'span'>): React.ReactElement {
  return (
    <span
      {...props}
      aria-hidden="true"
      className={cn('a63-Collapsible-indicator', className)}
      data-slot="collapsible-indicator"
    >
      {children ?? <ChevronDown aria-hidden />}
    </span>
  )
}

export function CollapsibleContent({
  className,
  ref,
  ...props
}: CollapsibleContentProps): React.ReactElement {
  // Marks the panel while its height animates, so collapsible.css clips it only then: an open
  // panel at rest does not clip, and a row's touch target at its edge is not cut off.
  const panel = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const node = panel.current
    if (!node) return undefined
    const resizing = (event: TransitionEvent) =>
      event.target === node && event.propertyName === 'height'
    const start = (event: TransitionEvent) => {
      if (resizing(event)) node.setAttribute('data-resizing', '')
    }
    const end = (event: TransitionEvent) => {
      if (resizing(event)) node.removeAttribute('data-resizing')
    }
    node.addEventListener('transitionrun', start)
    node.addEventListener('transitionend', end)
    node.addEventListener('transitioncancel', end)
    return () => {
      node.removeEventListener('transitionrun', start)
      node.removeEventListener('transitionend', end)
      node.removeEventListener('transitioncancel', end)
    }
  }, [])
  return (
    <CollapsiblePrimitive.Panel
      className={cn('a63-Collapsible-content', className)}
      ref={mergeRefs(panel, ref)}
      data-slot="collapsible-content"
      {...props}
    />
  )
}
