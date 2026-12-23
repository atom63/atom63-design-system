import { clsx } from 'clsx'
import type React from 'react'
import { ExampleContext } from '../../example-context'

export type ExampleFrameProps = {
  align?: 'left' | 'center'
  children: React.ReactNode
  className?: string
  embedded?: boolean
}

export function ExampleFrame({
  align = 'center',
  children,
  className,
  embedded = false,
}: ExampleFrameProps) {
  return (
    <div
      className={clsx(
        'mdx-example-frame relative overflow-hidden',
        embedded && 'flex items-center',
        className
      )}
      data-placement={embedded ? 'embedded' : 'standalone'}
      data-slot="mdx-example-frame"
    >
      <ExampleContext.Provider value={true}>
        <div
          className={clsx(
            'mdx-example-stage not-mdx relative flex w-full flex-wrap',
            align === 'center' && 'items-center justify-center [&>*]:mx-auto',
            align === 'left' && 'items-start justify-start'
          )}
        >
          {children}
        </div>
      </ExampleContext.Provider>
    </div>
  )
}
