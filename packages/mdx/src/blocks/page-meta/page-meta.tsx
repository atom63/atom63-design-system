import { clsx } from 'clsx'
import type { ReactNode } from 'react'

export type PageMetaProps = {
  children?: ReactNode
  className?: string
  description?: ReactNode
  eyebrow?: ReactNode
  meta?: ReactNode
  title: ReactNode
}

/** Page-level title, description, and metadata that follows MDX provider variants. */
export function PageMeta({
  title,
  description,
  eyebrow,
  meta,
  children,
  className,
}: PageMetaProps) {
  const hasMetaRow = eyebrow || meta

  return (
    <header
      data-slot="mdx-page-meta"
      className={clsx(
        'not-mdx mdx-page-meta mx-auto flex w-full flex-col items-start text-start first:mt-0',
        className
      )}
    >
      {hasMetaRow ? (
        <div className="mdx-page-meta-eyebrow flex flex-wrap items-center justify-start">
          {eyebrow ? <span className="uppercase">{eyebrow}</span> : null}
          {eyebrow && meta ? <span aria-hidden="true">·</span> : null}
          {meta ? <span>{meta}</span> : null}
        </div>
      ) : null}
      <div className="mdx-page-meta-heading flex flex-col items-start">
        <h1 className="mdx-page-meta-title">{title}</h1>
        {description ? <p className="mdx-page-meta-description">{description}</p> : null}
      </div>
      {children}
    </header>
  )
}
