import { Skeleton } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  anatomy: <Skeleton className="h-28 w-full max-w-64" />,
  base: (
    <div className="flex w-full max-w-48 items-center gap-item">
      <Skeleton className="size-10" shape="circle" />
      <div className="grid flex-1 gap-item">
        <Skeleton className="h-3 w-full" shape="text" />
        <Skeleton className="h-3 w-2/3" shape="text" />
      </div>
    </div>
  ),
  states: { 'reduced-motion': null },
}
