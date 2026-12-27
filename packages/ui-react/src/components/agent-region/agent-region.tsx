'use client'

import * as React from 'react'

import { afterAnimations } from '../../lib/after-animations'
import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'
import { useExit } from '../../lib/use-exit'
import { useUILabels } from '../../labels'

export type AgentRegionProps = React.ComponentProps<'div'> & {
  /** The words on the marker: who is at work. Defaults to the `agent` label ("Assistant"); `null` draws none. */
  label?: React.ReactNode
  /**
   * Called when the person presses, types, dictates or pastes anywhere in the region: stop the agent
   * there. Pass it only while the agent works; one action can call it more than once. Scrolling by
   * wheel or finger, moving focus with Tab and copying do not count, and neither do the events an
   * agent sends.
   */
  onTakeOver?: (event: Event) => void
  /** The element the agent is on, inside the region. The marker goes to it; `null` takes the marker away. */
  target?: Element | null
}

/** Keys that look around rather than change something. */
const LOOKING_KEYS = new Set(['Alt', 'Control', 'Meta', 'PageDown', 'PageUp', 'Shift', 'Tab'])

/** A text field draws its edge on a box around it: the marker goes around that. */
const FIELD_BOXES = [
  '[data-slot="input-group"]',
  '[data-slot="number-field"]',
  '[data-slot="input-control"], [data-slot="textarea-control"]',
]

function drawnBox(target: Element): Element {
  if (!target.matches('input, textarea')) return target
  for (const box of FIELD_BOXES) {
    const found = target.closest(box)
    if (found) return found
  }
  return target
}

/** Puts the marker over the target, in the region's own coordinates. */
function place(marker: HTMLElement, root: HTMLElement, target: Element): void {
  const from = root.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  const seen = target.isConnected && to.width > 0 && to.height > 0
  const x =
    getComputedStyle(root).direction === 'rtl'
      ? to.right - (from.left + root.clientLeft + root.clientWidth) + root.scrollLeft
      : to.left - (from.left + root.clientLeft) + root.scrollLeft
  const next = {
    '--agent-region-height': `${to.height}px`,
    '--agent-region-target-radius': getComputedStyle(target).borderStartStartRadius || '0px',
    '--agent-region-width': `${to.width}px`,
    '--agent-region-x': `${x}px`,
    '--agent-region-y': `${to.top - (from.top + root.clientTop) + root.scrollTop}px`,
    visibility: seen ? '' : 'hidden',
  }
  for (const [property, value] of Object.entries(next)) {
    if (marker.style.getPropertyValue(property) !== value) marker.style.setProperty(property, value)
  }
}

/** Keeps the marker on its target through scrolling and layout, and lets it travel to the next one. */
function useMarker(
  rootRef: React.RefObject<HTMLElement | null>,
  markerRef: React.RefObject<HTMLElement | null>,
  target: Element | null
): void {
  const placed = React.useRef<HTMLElement | null>(null)
  React.useLayoutEffect(() => {
    const root = rootRef.current
    const marker = markerRef.current
    if (!root || !marker || !target) return
    const box = drawnBox(target)
    // Only the way from one target to the next animates: on a target that moves, it would lag behind.
    const travels = placed.current === marker
    marker.toggleAttribute('data-travelling', travels)
    placed.current = marker
    place(marker, root, box)
    const cancel = travels
      ? afterAnimations(marker, () => marker.removeAttribute('data-travelling'))
      : undefined
    let frame = requestAnimationFrame(function follow() {
      place(marker, root, box)
      frame = requestAnimationFrame(follow)
    })
    return () => {
      cancel?.()
      cancelAnimationFrame(frame)
    }
  }, [markerRef, rootRef, target])
}

/*
 * The part of a page an agent works in. It draws a marker around the element the agent is on, in a
 * colour of its own so it is not read as keyboard focus, and the marker travels as `target` changes,
 * so the person can follow what is being changed. A press or a key in the region means the person
 * wants to do it: `onTakeOver` tells the host, which stops the agent. The marker is a picture;
 * say the same in words with a ChatStatus. Which element that is comes from the host, such as
 * `onStep` of `createAgentControls` in `@atom63/agent/page-controls`.
 */
export function AgentRegion({
  children,
  className,
  label,
  onBeforeInputCapture,
  onClickCapture,
  onKeyDownCapture,
  onPointerDownCapture,
  onPointerUpCapture,
  onTakeOver,
  ref: refProp,
  target = null,
  ...props
}: AgentRegionProps): React.ReactElement {
  const labels = useUILabels()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const setRoot = React.useMemo(() => mergeRefs(rootRef, refProp), [refProp])
  const { leaving, ref: markerRef, shown } = useExit<Element, HTMLDivElement>(target)
  useMarker(rootRef, markerRef, shown)
  const words = label === undefined ? labels.agent : label

  // An agent's events are made by a script, so the browser does not trust them.
  const takeOver = (event: Event) => {
    if (event.isTrusted) onTakeOver?.(event)
  }
  return (
    <div
      className={cn('a63-AgentRegion', className)}
      data-slot="agent-region"
      data-state={target ? 'working' : 'rest'}
      // Dictation and a paste from a menu put text in with no key.
      onBeforeInputCapture={event => {
        onBeforeInputCapture?.(event)
        takeOver(event.nativeEvent)
      }}
      // A screen reader or voice control activates with a click that no pointer or key led to.
      onClickCapture={event => {
        onClickCapture?.(event)
        if (event.detail === 0) takeOver(event.nativeEvent)
      }}
      // With Control or Command a key copies or runs a command; what it puts in is heard as input.
      onKeyDownCapture={event => {
        onKeyDownCapture?.(event)
        if (event.ctrlKey || event.metaKey || LOOKING_KEYS.has(event.key)) return
        takeOver(event.nativeEvent)
      }}
      onPointerDownCapture={event => {
        onPointerDownCapture?.(event)
        if (event.pointerType !== 'touch') takeOver(event.nativeEvent)
      }}
      // A finger may be starting to scroll; if it was, the browser cancels the pointer before this.
      onPointerUpCapture={event => {
        onPointerUpCapture?.(event)
        if (event.pointerType === 'touch') takeOver(event.nativeEvent)
      }}
      ref={setRoot}
      {...props}
    >
      {children}
      {shown ? (
        <div
          aria-hidden="true"
          className="a63-AgentRegion-marker"
          data-leaving={leaving ? '' : undefined}
          data-slot="agent-region-marker"
          ref={markerRef}
        >
          {words === null ? null : (
            <span className="a63-AgentRegion-label" data-slot="agent-region-label">
              {words}
            </span>
          )}
        </div>
      ) : null}
    </div>
  )
}
