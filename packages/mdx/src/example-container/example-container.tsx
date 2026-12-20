import { clsx } from 'clsx'
import type React from 'react'
import { ExampleFrame } from '../foundations/example/example-frame'
import { mdxStyles } from '../mdx-styles'

export interface ExampleContainerProps {
  align?: 'left' | 'center'
  children: React.ReactNode
  className?: string
  description?: string
  /** Nested inside DocExample — drops outer margin and border (parent supplies chrome). */
  embedded?: boolean
  spec?: React.ReactNode
  title?: string
  /** Use wide layout to break out of narrow prose constraints */
  wide?: boolean
}

export function ExampleContainer({
  children,
  align = 'center',
  description,
  spec,
  title,
  className,
  embedded = false,
  wide = false,
}: ExampleContainerProps) {
  const Wrapper = wide ? 'figure' : 'div'

  return (
    <Wrapper
      className={clsx(
        'example-container not-mdx not-prose @container',
        embedded ? 'my-0' : mdxStyles.spacing.component
      )}
      data-mdx-width={wide ? 'wide' : 'column'}
      data-slot="mdx-example"
    >
      {(title || description) && (
        <header
          className="mdx-example-header flex flex-col"
          data-align={align === 'left' ? 'start' : 'center'}
        >
          {title ? <p className="mdx-example-title">{title}</p> : null}
          {description ? <p className="mdx-example-description">{description}</p> : null}
        </header>
      )}
      <ExampleFrame align={align} className={className} embedded={embedded}>
        {children}
      </ExampleFrame>
      {spec ? <div className="w-full overflow-hidden">{spec}</div> : null}
    </Wrapper>
  )
}
