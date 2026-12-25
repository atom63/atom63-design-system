import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyErrorDetail,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@atom63/ui-react'
import { CloudAlert, ReceiptText, RefreshCw } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Invoices({ detail }: { detail?: 'collapsed' | 'expanded' }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CloudAlert aria-hidden />
        </EmptyMedia>
        <EmptyTitle>Couldn’t load your invoices</EmptyTitle>
        <EmptyDescription>They are safe. Try again in a minute.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <RefreshCw aria-hidden />
          Try again
        </Button>
        {detail ? (
          <EmptyErrorDetail defaultExpanded={detail === 'expanded'} error="GET /v1/invoices 503" />
        ) : null}
      </EmptyContent>
    </Empty>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Invoices detail="expanded" />,
  base: (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ReceiptText aria-hidden />
        </EmptyMedia>
        <EmptyTitle>No invoices yet</EmptyTitle>
        <EmptyDescription>The ones you send show here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">New invoice</Button>
      </EmptyContent>
    </Empty>
  ),
  parts: { 'error-toggle': '.a63-Empty-errorToggle' },
  stateLayout: 'pair',
  states: {
    collapsed: <Invoices detail="collapsed" />,
    error: <Invoices />,
    expanded: <Invoices detail="expanded" />,
  },
}
