import type * as React from 'react'

import { cn } from '../../lib/cn'

export type MediaFrameProps = React.ComponentProps<'div'> & {
  /** The media's width over its height, such as `1080 / 1350`. */
  ratio: number
  /**
   * The largest height, in any CSS length (`'70svh'`, `'100cqh'`) or a number of pixels. Without
   * it the frame is as wide as its container. A percentage does not work: it would measure the width.
   */
  maxHeight?: number | string
}

/*
 * MediaFrame — the box of one picture or video shown large. It takes the ratio as a number, so
 * the box is right before the file has loaded, and fits it into the container's width and a
 * largest height without bars. Like a block, it measures its parent, which needs a width of its
 * own: in a parent that shrinks to its content the frame has none. Put an `Image` with `aspectRatio="fill"`, an `<img>` or a
 * `<video>` in it. A picture at one of the fixed ratios needs only `Image`.
 */
export function MediaFrame({
  className,
  maxHeight,
  ratio,
  style,
  ...props
}: MediaFrameProps): React.ReactElement {
  const limited = maxHeight !== undefined
  const fit = {
    '--media-frame-ratio': ratio,
    ...(limited && {
      '--media-frame-max-height': typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
    }),
  } as React.CSSProperties
  return (
    <div
      className={cn('a63-MediaFrame', className)}
      data-limited={limited ? '' : undefined}
      data-slot="media-frame"
      style={{ ...fit, ...style }}
      {...props}
    />
  )
}
