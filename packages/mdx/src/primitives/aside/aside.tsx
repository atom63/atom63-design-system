import { clsx } from 'clsx'
import type { ReactNode } from 'react'

export type AsideSide = 'left' | 'right'

export type AsideProps = {
  children: ReactNode
  className?: string
  side?: AsideSide
}

// The float stays a utility; the width and the hang into the margin come from the mdx-layout recipe.
const sideFloat: Record<AsideSide, string> = {
  right: 'xl:float-right xl:clear-right',
  left: 'xl:float-left xl:clear-left',
}

export function Aside({ children, className, side = 'right' }: AsideProps) {
  return (
    <aside data-aside-side={side} className={clsx('mdx-aside', sideFloat[side], className)}>
      {children}
    </aside>
  )
}
