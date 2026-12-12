import * as React from 'react'

/**
 * Wraps a popup root's `onOpenChange` so it reports each change once. Base UI reports an outside
 * press on an open select or menu twice in a browser (`outside-press`, then `focus-out` as focus
 * leaves), though the popup closes once; the component specs in packages/design say a press
 * outside reports one open change. A report that names the state the popup is already in is
 * dropped: the controlled `open` where it is given, otherwise the last state reported or completed.
 */
export function useOpenChangeOnce<Details>({
  open,
  defaultOpen,
  onOpenChange,
  onOpenChangeComplete,
}: {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean, eventDetails: Details) => void) | undefined
  onOpenChangeComplete?: ((open: boolean) => void) | undefined
}): {
  onOpenChange: (open: boolean, eventDetails: Details) => void
  onOpenChangeComplete: (open: boolean) => void
} {
  const reported = React.useRef(defaultOpen ?? false)
  const report = React.useCallback(
    (next: boolean, eventDetails: Details) => {
      const current = open ?? reported.current
      if (next === current) return
      reported.current = next
      onOpenChange?.(next, eventDetails)
      // A handler that cancels the change keeps the popup as it was.
      if ((eventDetails as { isCanceled?: boolean } | undefined)?.isCanceled)
        reported.current = current
    },
    [open, onOpenChange]
  )
  const complete = React.useCallback(
    (next: boolean) => {
      reported.current = next
      onOpenChangeComplete?.(next)
    },
    [onOpenChangeComplete]
  )
  return { onOpenChange: report, onOpenChangeComplete: complete }
}
