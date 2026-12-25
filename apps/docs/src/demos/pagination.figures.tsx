import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Pages({ current }: { current?: number }) {
  return (
    <Pagination>
      <PaginationContent>
        {[1, 2, 3].map(page => (
          <PaginationItem key={page}>
            <PaginationLink href={`?page=${page}`} isActive={page === current}>
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="?page=1" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="?page=2" isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="?page=3" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  base: <Pages />,
  parts: {
    link: '.a63-Pagination-link[aria-current]',
    next: '[data-slot="pagination-item"]:last-child a',
    previous: '[data-slot="pagination-item"]:first-child a',
  },
  states: {
    current: <Pages current={2} />,
    disabled: (
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious disabled />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?page=2" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    ),
  },
}
