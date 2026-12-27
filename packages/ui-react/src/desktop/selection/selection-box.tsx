import type * as React from 'react'

import { cn } from '../../lib/cn'
import type { SelectionBoxRect } from './use-box-drag'

export interface SelectionBoxProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** `selectionBox` of `useListSelection`. Nothing is drawn while it is null. */
  box: SelectionBoxRect | null
}

/**
 * The box a person drags around items to select them. Draw it last inside the element that takes
 * `listProps`, which needs `position: relative`.
 */
export function SelectionBox({
  box,
  className,
  style,
  ...props
}: SelectionBoxProps): React.ReactElement | null {
  if (!box) return null
  const place = {
    '--selection-box-height': `${box.height}px`,
    '--selection-box-width': `${box.width}px`,
    '--selection-box-x': `${box.x}px`,
    '--selection-box-y': `${box.y}px`,
  } as React.CSSProperties
  return (
    <div
      {...props}
      aria-hidden
      className={cn('a63-SelectionBox', className)}
      data-slot="selection-box"
      style={{ ...place, ...style }}
    />
  )
}
