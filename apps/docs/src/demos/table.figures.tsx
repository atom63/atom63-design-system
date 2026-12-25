import {
  Frame,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type TableSortDirection,
} from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const ROWS = [
  { amount: '€620', client: 'Mina Park' },
  { amount: '€1,840', client: 'Casa Verde' },
]

function Invoices({ direction, selected }: { direction?: TableSortDirection; selected?: boolean }) {
  const rows = direction === 'descending' ? [...ROWS].reverse() : ROWS
  return (
    <Table
      aria-label="Invoices"
      size="sm"
      sort={direction ? { column: 'amount', direction } : undefined}
    >
      <TableHeader>
        <TableRow>
          <TableHead>Client</TableHead>
          <TableHead align="end" sortKey={direction && 'amount'}>
            Amount
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ amount, client }, index) => (
          <TableRow key={client} selected={selected && index === 0}>
            <TableCell>{client}</TableCell>
            <TableCell align="end">{amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Frame className="w-full">
      <Table sort={{ column: 'amount', direction: 'ascending' }}>
        <TableCaption>Invoices in May</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead align="end" sortKey="amount">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map(({ amount, client }) => (
            <TableRow key={client}>
              <TableCell emphasis="strong">{client}</TableCell>
              <TableCell align="end">{amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell align="end">€2,460</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </Frame>
  ),
  base: <Invoices />,
  parts: {
    frame: '[data-slot="frame"]',
    'sort-button': '.a63-Table-sort-button',
    table: '.a63-Table',
  },
  stateLayout: 'pair',
  states: {
    'row-hover': <Invoices />,
    'row-selected': <Invoices selected />,
    'sort-ascending': <Invoices direction="ascending" />,
    'sort-descending': <Invoices direction="descending" />,
  },
}
