'use client'

import * as React from 'react'

/**
 * The words components add on their own: names of icon-only controls, visually hidden text and
 * a few default visible labels. English by default. Pass a translation to `UIProvider labels`;
 * a component's own prop (`label`, `aria-label`, `children`) still wins over these.
 */
export interface UILabels {
  /** Who works in an AgentRegion, on its marker. */
  agent: string
  /** Autocomplete's clear button. */
  clear: string
  /** SearchField's clear button. */
  clearSearch: string
  /** The close button of Dialog and Sheet. */
  close: string
  /** ChatChange's button that shows how it was while it is held. */
  compare: string
  /** CopyButton's name after a copy when it is icon-only, and its toast. */
  copied: string
  /** The words CopyButton shows after a copy, in place of its own text. */
  copiedShort: string
  /** CopyButton's name when it is icon-only. */
  copy: string
  /** CopyButton's toast when the copy fails. */
  copyFailed: string
  /** The time ChatStatus counts, from whole seconds: "8s", "1m 04s". */
  elapsed: (seconds: number) => string
  /** ChatConversation's button that scrolls back to the newest turn. */
  jumpToLatest: string
  /** ChatChange's words while the reader looks at how it was. */
  howItWas: string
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
  /** DatePicker's placeholder while no date is chosen. */
  pickDate: string
  /** DatePicker's placeholder in range mode while no dates are chosen. */
  pickDates: string
  /** PaginationPrevious's name when it has no children. */
  previousPage: string
  /** PaginationPrevious's visible label. */
  previousPageShort: string
  /** CarouselPrevious's hidden text. */
  previousSlide: string
  /** ChatChange's button that puts an undone change back. */
  redo: string
  /** The button that takes the quote off a ChatComposer. */
  removeQuote: string
  /** ComboboxChip's remove button, from the chip's label when it is text. */
  removeValue: (label?: string) => string
  /** CommandInput's name. */
  searchCommands: string
  /** Combobox's trigger button. */
  showOptions: string
  /** Autocomplete's trigger button. */
  showSuggestions: string
  /** Each CarouselDots button, from a zero-based index and the count. */
  slideOf: (index: number, count: number) => string
  /** The CarouselDots group. */
  slides: string
  /** Hidden text after a done step in Steps. */
  stepDone: string
  /** The Steps list, from the zero-based index of the current step and the count. */
  stepOf: (index: number, count: number) => string
  /** The ChatSuggestions group. */
  suggestions: string
  /** The Sidebar landmark, and its phone sheet. */
  sidebar: string
  /** SidebarTrigger and SidebarRail. */
  toggleSidebar: string
  /** ChatChange's button that takes the change back. */
  undo: string
  /** Hidden text before the sentence of an undone ChatChange. */
  undone: string
  /** Hidden text for the arrow between the two values of a ChatChangeDetail. */
  valueTo: string
}

export const defaultUILabels: UILabels = {
  agent: 'Assistant',
  clear: 'Clear',
  clearSearch: 'Clear search',
  close: 'Close',
  compare: 'Show before',
  copied: 'Copied to clipboard',
  copiedShort: 'Copied!',
  copy: 'Copy',
  copyFailed: 'Failed to copy to clipboard',
  elapsed: seconds =>
    seconds < 60
      ? `${seconds}s`
      : `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`,
  howItWas: 'How it was',
  jumpToLatest: 'Jump to latest',
  loading: 'Loading',
  morePages: 'More pages',
  nextPage: 'Go to next page',
  nextPageShort: 'Next',
  nextSlide: 'Next slide',
  pagination: 'Pagination',
  pickDate: 'Pick a date',
  pickDates: 'Pick dates',
  previousPage: 'Go to previous page',
  previousPageShort: 'Previous',
  previousSlide: 'Previous slide',
  redo: 'Redo',
  removeQuote: 'Remove quote',
  removeValue: label => (label ? `Remove ${label}` : 'Remove'),
  searchCommands: 'Search commands',
  showOptions: 'Show options',
  showSuggestions: 'Show suggestions',
  sidebar: 'Sidebar',
  slideOf: (index, count) => `Slide ${index + 1} of ${count}`,
  slides: 'Slides',
  stepDone: 'done',
  stepOf: (index, count) => `Step ${index + 1} of ${count}`,
  suggestions: 'Suggestions',
  toggleSidebar: 'Toggle Sidebar',
  undo: 'Undo',
  undone: 'Undone',
  valueTo: 'to',
}

export const UILabelsContext = React.createContext<UILabels>(defaultUILabels)

/** The labels in force here: the nearest `UIProvider labels`, merged over its ancestors'. */
export function useUILabels(): UILabels {
  return React.useContext(UILabelsContext)
}
