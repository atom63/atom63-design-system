import {
  Badge,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type TableSort,
} from '@atom63/ui-react'
import { useState } from 'react'

const INVOICES = [
  { amount: 1840, client: 'Casa Verde', status: 'Paid', tone: 'success' },
  { amount: 620, client: 'Mina Park', status: 'Sent', tone: 'info' },
  { amount: 2475, client: 'Atelier Nord', status: 'Overdue', tone: 'error' },
  { amount: 310, client: 'Porto Prints', status: 'Sent', tone: 'info' },
] as const

const euros = new Intl.NumberFormat('en-IE', {
  currency: 'EUR',
  maximumFractionDigits: 0,
  style: 'currency',
})

export default function TableDemo() {
  const [sort, setSort] = useState<TableSort>({ column: 'amount', direction: 'descending' })
  const rows = [...INVOICES].sort((a, b) =>
    sort.direction === 'ascending' ? a.amount - b.amount : b.amount - a.amount
  )

  return (
    <Table aria-label="Invoices in May" onSortChange={setSort} sort={sort}>
      <TableHeader>
        <TableRow>
          <TableHead>Client</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="end" sortKey="amount">
            Amount
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(invoice => (
          <TableRow key={invoice.client}>
            <TableCell emphasis="strong">{invoice.client}</TableCell>
            <TableCell>
              <Badge variant={invoice.tone}>{invoice.status}</Badge>
            </TableCell>
            <TableCell align="end">{euros.format(invoice.amount)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell align="end">{euros.format(5245)}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
