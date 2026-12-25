import {
  FeedbackState,
  ItemGroup,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableSort,
  type TableSortDirection,
} from '@atom63/ui-react'
import { SearchX } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'

import { EmptyState } from '../empty-state/empty-state'

export const template = {
  id: 'data-table-section',
  kind: 'block',
  title: 'Data table section',
  description:
    'A collection shown as a table on wide screens and as stacked rows on phones, with a live result count, per-row actions and an empty state that offers a way out.',
  category: 'collections',
  tags: ['table', 'list', 'rows', 'responsive', 'empty state', 'results'],
  readiness: 'ready',
} as const

export interface DataTableColumn<Row> {
  /** `end` for numbers and amounts, so digits line up. */
  align?: 'start' | 'end'
  cell: (row: Row) => ReactNode
  header: string
  key: string
  /** Makes the header a sort button. Its `key` is the `sort.column` it reports; the caller
   *  sorts the rows. */
  sortable?: boolean
  /** The direction a first press sorts this column in, such as `descending` for amounts. */
  firstSortDirection?: TableSortDirection
  /** The table width at which this column first appears. */
  showFrom?: 'sm' | 'md' | 'lg'
}

export interface DataTableEmpty {
  /** The next step, usually a button that clears the filters. */
  action?: ReactNode
  description: string
  title: string
}

export interface DataTableError {
  description: string
  /** Shows a retry button that calls it. */
  onRetry?: () => void
  /** @default 'Try again' */
  retryLabel?: string
  title: string
}

export interface DataTableSectionProps<Row> {
  /** The visually hidden header of the row-actions column. */
  actionsLabel?: string
  /** Names the table and the phone list for assistive technology. */
  label: string
  /** Replaces the rows with placeholder rows, announced with `loadingLabel`. */
  loading?: boolean
  /** @default 'Loading' */
  loadingLabel?: string
  /** The first column is the row's title in the phone layout. */
  columns: readonly DataTableColumn<Row>[]
  empty: DataTableEmpty
  /** The empty state's icon, a lucide element marked `aria-hidden`. Defaults to `SearchX`. */
  emptyIcon?: ReactNode
  /** Replaces the rows with an error and an optional retry; it wins over `loading`. */
  error?: DataTableError
  getRowKey: (row: Row) => string
  /** Heading level of the empty state's title: one below the heading above the section. */
  headingLevel?: 2 | 3 | 4
  /**
   * Product-specific phone composition; the table remains column-driven. Return an `Item`: the
   * phone rows sit in an inset `ItemGroup`, which squares and divides them. Mark the selected row
   * with `data-selected` and `aria-current`.
   */
  renderPhoneRow?: (row: Row) => ReactNode
  rowActions?: (row: Row) => ReactNode
  rows: readonly Row[]
  /** Highlights the open record, and marks it `aria-current`, without making the row itself
   *  interactive. */
  selectedRowKey?: string
  /** A short count such as "12 of 25 invoices", announced when it changes. */
  summary: string
  /** The column the rows are sorted by (controlled). The caller sorts `rows`. */
  sort?: TableSort | null
  /** Called when a sortable header is pressed, with the sort to apply. */
  onSortChange?: (sort: TableSort) => void
  /** Shown under the rows in both layouts, usually a `Pagination`; the caller passes the page of
   *  `rows` it shows. */
  pagination?: ReactNode
}

const alignClass = (align: DataTableColumn<unknown>['align']) =>
  align === 'end' ? 'text-end tabular-nums' : 'text-start'

const showFromClass = {
  sm: '',
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
} as const

const columnClass = <Row,>(column: DataTableColumn<Row>) =>
  `${alignClass(column.align)} ${showFromClass[column.showFrom ?? 'sm']}`.trim()

/*
 * A wide table does not fit a phone, so below `sm` each row becomes a stacked
 * item: the first column is its title and the rest are label and value pairs.
 * Only one layout is displayed at a time; the hidden one is out of the
 * accessibility tree.
 */
export function DataTableSection<Row>({
  actionsLabel = 'Actions',
  columns,
  empty,
  emptyIcon = <SearchX aria-hidden />,
  error,
  getRowKey,
  headingLevel = 2,
  label,
  loading = false,
  loadingLabel = 'Loading',
  onSortChange,
  pagination,
  renderPhoneRow,
  rowActions,
  rows,
  selectedRowKey,
  sort,
  summary,
}: DataTableSectionProps<Row>) {
  const [titleColumn, ...detailColumns] = columns
  return (
    <div className="flex flex-col gap-3">
      <p aria-live="polite" className="text-muted-foreground text-sm">
        {summary}
      </p>
      {error ? (
        <FeedbackState
          actions={
            error.onRetry
              ? [
                  {
                    icon: 'refreshCw',
                    label: error.retryLabel ?? 'Try again',
                    onClick: error.onRetry,
                    variant: 'outline',
                  },
                ]
              : undefined
          }
          description={error.description}
          level={headingLevel}
          state="error"
          title={error.title}
        />
      ) : loading ? (
        <div
          aria-label={loadingLabel}
          className="divide-border border-border flex flex-col divide-y rounded-lg border"
          data-slot="data-table-loading"
          role="status"
        >
          {[0, 1, 2, 3, 4].map(index => (
            <div className="gap-group p-inset flex items-center" key={index}>
              <Skeleton className="h-4 min-w-0 flex-1" />
              <Skeleton className="hidden h-4 w-24 sm:block" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          action={empty.action}
          description={empty.description}
          headingLevel={headingLevel}
          icon={emptyIcon}
          title={empty.title}
        />
      ) : (
        <>
          {/* A `frame` ancestor draws the table as a bordered card, like the phone list. */}
          <div className="hidden sm:block" data-slot="frame">
            <Table aria-label={label} onSortChange={onSortChange} sort={sort}>
              <TableHeader>
                <TableRow>
                  {columns.map(column => (
                    <TableHead
                      className={columnClass(column)}
                      firstSortDirection={column.firstSortDirection}
                      key={column.key}
                      sortKey={column.sortable ? column.key : undefined}
                    >
                      {column.header}
                    </TableHead>
                  ))}
                  {rowActions ? (
                    <TableHead className="w-0">
                      <span className="sr-only">{actionsLabel}</span>
                    </TableHead>
                  ) : null}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(row => (
                  <TableRow
                    aria-current={getRowKey(row) === selectedRowKey ? 'true' : undefined}
                    data-state={getRowKey(row) === selectedRowKey ? 'selected' : undefined}
                    key={getRowKey(row)}
                  >
                    {columns.map(column => (
                      <TableCell className={columnClass(column)} key={column.key}>
                        {column.cell(row)}
                      </TableCell>
                    ))}
                    {rowActions ? (
                      <TableCell className="text-end">{rowActions(row)}</TableCell>
                    ) : null}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {renderPhoneRow ? (
            <ItemGroup aria-label={label} className="sm:hidden" variant="inset">
              {rows.map(row => (
                <Fragment key={getRowKey(row)}>{renderPhoneRow(row)}</Fragment>
              ))}
            </ItemGroup>
          ) : (
            <ul
              aria-label={label}
              className="divide-border border-border flex flex-col divide-y overflow-hidden rounded-lg border sm:hidden"
            >
              {rows.map(row => (
                <li
                  className="p-inset flex items-start gap-3 data-[selected]:bg-[var(--a63-selected-background)] data-[selected]:text-[var(--a63-selected-foreground)]"
                  aria-current={getRowKey(row) === selectedRowKey ? 'true' : undefined}
                  data-selected={getRowKey(row) === selectedRowKey ? '' : undefined}
                  key={getRowKey(row)}
                >
                  <>
                    <div className="gap-item flex min-w-0 flex-1 flex-col">
                      {titleColumn ? (
                        <div className="text-foreground font-medium [overflow-wrap:anywhere]">
                          {titleColumn.cell(row)}
                        </div>
                      ) : null}
                      <dl className="gap-x-group gap-y-tight grid grid-cols-[auto_minmax(0,1fr)] text-sm">
                        {detailColumns.map(column => (
                          <div className="contents" key={column.key}>
                            <dt className="text-muted-foreground">{column.header}</dt>
                            <dd
                              className={
                                column.align === 'end'
                                  ? '[overflow-wrap:anywhere] tabular-nums'
                                  : '[overflow-wrap:anywhere]'
                              }
                            >
                              {column.cell(row)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                    {rowActions ? rowActions(row) : null}
                  </>
                </li>
              ))}
            </ul>
          )}
          {pagination}
        </>
      )}
    </div>
  )
}
