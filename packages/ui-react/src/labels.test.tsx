import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CopyButton } from './components/copy-button'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from './components/pagination'
import { Spinner } from './components/spinner'
import { defaultUILabels } from './labels'
import { UIProvider } from './provider'

function Pager() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" />
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

describe('UIProvider labels', () => {
  it('uses the English defaults without a provider', () => {
    render(
      <>
        <Spinner />
        <Pager />
      </>
    )
    expect(screen.getByRole('status', { name: defaultUILabels.loading })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to previous page' })).toBeInTheDocument()
    expect(screen.getByText('More pages')).toBeInTheDocument()
  })

  it('translates built-in words, merging nested scopes', () => {
    render(
      <UIProvider labels={{ loading: '加载中', pagination: '分页' }}>
        <UIProvider labels={{ nextPage: '下一页', nextPageShort: '下一页' }}>
          <Spinner />
          <Pager />
          <CopyButton value="x" />
        </UIProvider>
      </UIProvider>
    )
    expect(screen.getByRole('status', { name: '加载中' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: '分页' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '下一页' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to previous page' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument()
  })

  it('lets a component prop win over the provider', () => {
    render(
      <UIProvider labels={{ copy: '复制', loading: '加载中' }}>
        <CopyButton label="Copy link" value="x" />
        <Spinner aria-label="Saving" />
      </UIProvider>
    )
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Saving' })).toBeInTheDocument()
  })
})
