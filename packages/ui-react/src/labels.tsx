'use client'

import * as React from 'react'

/**
 * The words components add on their own: names of icon-only controls, visually hidden text and
 * a few default visible labels. English by default. Pass a translation to `UIProvider labels`;
 * a component's own prop (`label`, `aria-label`, `children`) still wins over these.
 */
export interface UILabels {
  /** Autocomplete's clear button. */
  clear: string
  /** SearchField's clear button. */
  clearSearch: string
  /** The close button of Dialog and Sheet. */
  close: string
  /** CopyButton's name after a copy, and its toast. */
  copied: string
  /** CopyButton's name. */
  copy: string
  /** Spinner's name. */
  loading: string
  /** PaginationEllipsis hidden text. */
  morePages: string
  /** PaginationNext's name when it has no children. */
  nextPage: string
  /** PaginationNext's visible label. */
  nextPageShort: string
  /** CarouselNext's hidden text. */
  nextSlide: string
  /** Pagination's navigation landmark. */
  pagination: string
  /** PaginationPrevious's name when it has no children. */
  previousPage: string
  /** PaginationPrevious's visible label. */
  previousPageShort: string
  /** CarouselPrevious's hidden text. */
  previousSlide: string
  /** CommandInput's name. */
  searchCommands: string
  /** Autocomplete's trigger button. */
  showSuggestions: string
  /** Each CarouselDots button, from a zero-based index and the count. */
  slideOf: (index: number, count: number) => string
  /** The CarouselDots group. */
  slides: string
  /** SidebarTrigger and SidebarRail. */
  toggleSidebar: string
}

export const defaultUILabels: UILabels = {
  clear: 'Clear',
  clearSearch: 'Clear search',
  close: 'Close',
  copied: 'Copied to clipboard',
  copy: 'Copy',
  loading: 'Loading',
  morePages: 'More pages',
  nextPage: 'Go to next page',
  nextPageShort: 'Next',
  nextSlide: 'Next slide',
  pagination: 'Pagination',
  previousPage: 'Go to previous page',
  previousPageShort: 'Previous',
  previousSlide: 'Previous slide',
  searchCommands: 'Search commands',
  showSuggestions: 'Show suggestions',
  slideOf: (index, count) => `Slide ${index + 1} of ${count}`,
  slides: 'Slides',
  toggleSidebar: 'Toggle Sidebar',
}

export const UILabelsContext = React.createContext<UILabels>(defaultUILabels)

/** The labels in force here: the nearest `UIProvider labels`, merged over its ancestors'. */
export function useUILabels(): UILabels {
  return React.useContext(UILabelsContext)
}
