export type ContainerMaxWidth =
  'fluid' | 'widest' | 'wider' | 'wide' | 'default' | 'narrow' | 'narrower' | 'narrowest'

/**
 * Shared max-width class map for Container and GridChrome: class hooks the page-layout recipe
 * sizes, from 36rem (narrowest) to 88rem (widest).
 */
export const containerMaxWidthStyles: Record<ContainerMaxWidth, string> = {
  fluid: 'a63-MaxWidth-fluid',
  widest: 'a63-MaxWidth-widest',
  wider: 'a63-MaxWidth-wider',
  wide: 'a63-MaxWidth-wide',
  default: 'a63-MaxWidth-default',
  narrow: 'a63-MaxWidth-narrow',
  narrower: 'a63-MaxWidth-narrower',
  narrowest: 'a63-MaxWidth-narrowest',
}

/**
 * Centered max-width frame (no Tailwind `container` padding).
 * Used for fixed rails / guides so edges align with content chrome.
 */
export function containerFrameClassName(maxWidth: ContainerMaxWidth = 'default'): string {
  return `mx-auto w-full min-w-0 ${containerMaxWidthStyles[maxWidth]}`
}
