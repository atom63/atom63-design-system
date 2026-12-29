import { useLayoutEffect } from 'react'

const ATTRIBUTE = 'data-a63-scrollbars'

/** Whether the system's scrollbars take room beside the content (Windows, a Mac with a mouse). */
function scrollbarsTakeRoom(): boolean {
  const probe = document.createElement('div')
  probe.style.cssText =
    'position:fixed;visibility:hidden;width:100px;height:100px;overflow:scroll;scrollbar-width:auto'
  document.body.append(probe)
  const room = probe.offsetWidth - probe.clientWidth
  probe.remove()
  return room > 0
}

/**
 * Stamps `data-a63-scrollbars` on `<html>`, once per page: `classic` where scrollbars take room,
 * `overlay` where they lie over the content. `@atom63/styles` draws the browser's own scrollbars
 * from it (`utils/scroll-bar.css`), because CSS alone cannot tell the two apart.
 */
export function useHostScrollbars(): void {
  useLayoutEffect(() => {
    const root = document.documentElement
    if (root.hasAttribute(ATTRIBUTE)) return
    root.setAttribute(ATTRIBUTE, scrollbarsTakeRoom() ? 'classic' : 'overlay')
  }, [])
}
