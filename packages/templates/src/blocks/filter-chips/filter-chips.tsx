import { ScrollableList, ToggleGroup, ToggleGroupItem } from '@atom63/ui-react'

export const template = {
  id: 'filter-chips',
  kind: 'block',
  title: 'Filter chips',
  description:
    'A single-choice row of filter pills over a collection (All, Photos, Videos), with an optional count on each. It scrolls sideways when it does not fit, so it stays one row on a phone.',
  category: 'collections',
  tags: ['filter', 'chips', 'pills', 'categories', 'tabs', 'segments', 'scroll', 'phone'],
  readiness: 'ready',
} as const

export interface FilterChip {
  value: string
  label: string
  /** How many items the filter keeps, shown after the label. */
  count?: number
}

export interface FilterChipsProps {
  /** Names the row for screen readers: `Filter pictures`. */
  'aria-label': string
  chips: readonly FilterChip[]
  value: string
  onValueChange: (value: string) => void
}

/*
 * One filter is always on: pressing the current chip again keeps it, so the
 * collection never falls into an unfiltered state the row does not show.
 * Selection stays neutral; the page's accent belongs to its main action.
 */
export function FilterChips({
  'aria-label': ariaLabel,
  chips,
  onValueChange,
  value,
}: FilterChipsProps) {
  return (
    <ScrollableList className="min-w-0" showChevrons={false}>
      <ToggleGroup
        aria-label={ariaLabel}
        onValueChange={next => {
          const [picked] = next
          if (typeof picked === 'string') onValueChange(picked)
        }}
        size="sm"
        value={[value]}
        variant="pills"
      >
        {chips.map(chip => (
          <ToggleGroupItem key={chip.value} value={chip.value}>
            {chip.label}
            {chip.count === undefined ? null : (
              <span className="tabular-nums opacity-70">{chip.count}</span>
            )}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </ScrollableList>
  )
}
