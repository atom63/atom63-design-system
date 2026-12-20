import { clsx } from 'clsx'
import { Maximize2 } from 'lucide-react'
import { MDX_FIGURE_LIGHTBOX_GALLERY_ID } from './constants'

export type FigureLightboxTriggerProps = {
  alt: string
  caption?: string
  children: React.ReactNode
  className?: string
  galleryId?: string
  height: number
  src: string
  width: number
}

export function FigureLightboxTrigger({
  src,
  alt,
  caption,
  width,
  height,
  galleryId = MDX_FIGURE_LIGHTBOX_GALLERY_ID,
  className,
  children,
}: FigureLightboxTriggerProps) {
  const label = alt.trim() ? `View ${alt} in gallery` : 'View image in gallery'

  return (
    <button
      aria-label={label}
      className={clsx(
        'mdx-lightbox-trigger relative block w-full cursor-zoom-in overflow-hidden border-none bg-transparent p-0',
        className
      )}
      data-gallery-id={galleryId}
      data-pswp-alt={alt}
      data-pswp-caption={caption}
      data-pswp-height={height}
      data-pswp-src={src}
      data-pswp-width={width}
      type="button"
    >
      {children}
      <span
        aria-hidden="true"
        className="mdx-lightbox-badge pointer-events-none absolute flex items-center justify-center"
      >
        <Maximize2 className="mdx-lightbox-badge-icon" />
      </span>
    </button>
  )
}
