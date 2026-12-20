import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface ReaderLayoutProps {
  aside?: ReactNode
  asideClassName?: string
  children: ReactNode
  className?: string
  contentClassName?: string
  /** Keep the aside column even with no aside, so the content measure holds across pages. */
  reserveAside?: boolean
}

export function ReaderLayout({
  aside,
  asideClassName,
  children,
  className,
  contentClassName,
  reserveAside = false,
}: ReaderLayoutProps) {
  return (
    <div
      className={cn('a63-ReaderLayout mx-auto flex w-full', className)}
      data-slot="reader-layout"
    >
      <article
        className={cn('a63-ReaderLayout-content min-w-0 flex-1', contentClassName)}
        data-slot="reader-layout-content"
      >
        {children}
      </article>
      {aside || reserveAside ? (
        <div
          aria-hidden={aside ? undefined : true}
          className={cn('a63-ReaderLayout-aside hidden shrink-0 xl:block', asideClassName)}
          data-slot="reader-layout-aside"
        >
          {aside}
        </div>
      ) : null}
    </div>
  )
}
