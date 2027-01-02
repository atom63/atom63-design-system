import type { ComponentProps } from 'react'

/** A link to another site, which opens beside this one. */
export function NewTabLink({ children, ...props }: ComponentProps<'a'>) {
  return (
    <a {...props} rel="noopener" target="_blank">
      {children}
    </a>
  )
}
