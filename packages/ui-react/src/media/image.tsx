'use client'

import { motion } from 'motion/react'
import { memo, useEffect, useRef, useState } from 'react'
import { Skeleton } from '../components/skeleton'
import { cn } from '../lib/cn'
import { useLazyMedia } from './hooks/use-lazy-media'
import { useIsMobile } from './hooks/use-mobile'
import { useReducedMotion } from './hooks/use-reduced-motion'
import { IMAGE_MOTION } from '../lib/component-motion/image.generated'

// Module-level cache to track which images have been animated
// This persists across component re-renders, remounts, and even window minimize/restore
// Once an image fades in, it will never fade in again during the session
// This prevents annoying re-animations when changing window focus or restoring minimized windows
const animatedImagesCache = new Set<string>()

/** Shared fade-in transition for image reveal — hoisted to avoid
 *  creating a new object on every render of ImageDisplay. */
const IMAGE_REVEAL_INITIAL = { opacity: 0, scale: 1.02 } as const
const IMAGE_REVEAL_ANIMATE = { opacity: 1, scale: 1 } as const
const IMAGE_REVEAL_TRANSITION = IMAGE_MOTION.reveal

// Optional: Export function to clear cache if needed (e.g., on route change)
export const clearImageAnimationCache = () => animatedImagesCache.clear()

// Supported aspect ratios for the Image component
export type AspectRatio =
  | 'auto'
  | 'fill'
  | '1/1'
  | '4/3'
  | '3/4'
  | '16/9'
  | '9/16'
  | '2/3'
  | '3/2'
  | '5/4'
  | '21/9'
  | '9/21'

/** One art-directed `<source>` of a responsive image. */
export interface ImageSource {
  /** Media query that selects this source, such as `(max-width: 767px)`. */
  media?: string
  sizes?: string
  srcSet: string
  /** MIME type, such as `image/avif`. */
  type?: string
}

/** The natural size of a loaded image, in pixels. */
export interface ImageNaturalSize {
  height: number
  width: number
}

export interface ImageProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onLoad'> {
  alt?: string
  aspectRatio?: AspectRatio
  className?: string
  containerClassName?: string
  decoding?: 'async' | 'sync' | 'auto' // Image decoding hint for browser
  errorText?: string
  fallbackText?: string
  fetchPriority?: 'high' | 'low' | 'auto' // Fetch priority hint
  forceNoLazy?: boolean // Force disable lazy loading (for UI components)
  imageClassName?: string
  lazy?: boolean
  /**
   * Called once the image has loaded, with its natural size in pixels, so a
   * caller can pick a fit or a layout from the picture's own proportions.
   */
  onLoad?: (size: ImageNaturalSize) => void
  onError?: () => void // Callback when image fails (parent can swap src / fallback)
  priority?: boolean // Disable lazy loading for above-the-fold images
  rootMargin?: string
  showSkeleton?: boolean
  skeletonClassName?: string
  /**
   * Layout width of the image for the browser to pick a `srcSet` candidate,
   * such as `100vw`. Used with `srcSet` or `sources`.
   */
  sizes?: string
  /**
   * Art-directed sources, tried in order before `src`. Passing `sources` or
   * `srcSet` renders a native `<picture>`/`<img>` with native lazy loading.
   */
  sources?: ImageSource[]
  src?: string
  /** Width candidates for `src`, such as `plate-960.webp 960w, plate-1920.webp 1920w`. */
  srcSet?: string
}

export const Image = ({ sizes, sources, srcSet, ...props }: ImageProps) =>
  props.src && (srcSet || sources?.length) ? (
    <ResponsiveImage {...props} sizes={sizes} sources={sources} src={props.src} srcSet={srcSet} />
  ) : (
    <LoadedImage {...props} />
  )

/** The JS-preloaded path: one `src`, revealed once it has decoded. */
const LoadedImage = ({
  src,
  alt,
  className,
  imageClassName,
  aspectRatio = '16/9',
  fallbackText = 'No image provided',
  errorText = 'Failed to load image',
  showSkeleton = true,
  skeletonClassName,
  containerClassName,
  lazy = true,
  rootMargin = '100px',
  priority = false,
  forceNoLazy = false,
  onLoad,
  onError,
  decoding = 'async',
  fetchPriority = 'auto',
  ...props
}: Omit<ImageProps, 'sizes' | 'sources' | 'srcSet'>) => {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(
    null
  )
  const isMobile = useIsMobile()
  const reducedMotion = useReducedMotion()

  // Lazy by default. `priority` (above the fold) and `forceNoLazy` (the caller
  // knows the element is never observable — zero-sized, clipped, or already
  // warmed by its own preload) are the only opt-outs.
  const shouldUseLazy = lazy && !priority && !forceNoLazy
  const { ref: lazyRef, shouldLoad } = useLazyMedia({
    rootMargin: shouldUseLazy ? rootMargin : '0px', // Reduce unnecessary triggering
    enabled: shouldUseLazy,
  })

  useEffect(() => {
    if (!src) {
      setHasError(true)
      setIsLoading(false)
      return
    }

    // Only load image if lazy loading is disabled or if it should load
    // Don't reset states if image is already loaded to prevent flashing
    if (!shouldUseLazy || shouldLoad) {
      if (imageSrc === src) {
        return // Already loaded this image
      }

      setIsLoading(true)
      setHasError(false)
      // Don't reset imageSrc to null to prevent flash

      const img = new window.Image()

      // Set decoding attribute for async image decoding
      if (decoding) {
        img.decoding = decoding
      }

      // Set fetchpriority for resource prioritization (Chrome/Edge)
      if (fetchPriority && 'fetchPriority' in img) {
        ;(img as HTMLImageElement & { fetchPriority: string }).fetchPriority = fetchPriority
      }

      // Use decode() API for better performance (non-blocking)
      const loadImage = () => {
        if ('decode' in img && decoding === 'async') {
          img
            .decode()
            .then(() => {
              setImageSrc(src)
              setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight })
              setIsLoading(false)
              onLoad?.({ width: img.naturalWidth, height: img.naturalHeight })
            })
            .catch(() => {
              // decode() failed, fall back to regular onload
              setImageSrc(src)
              setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight })
              setIsLoading(false)
              onLoad?.({ width: img.naturalWidth, height: img.naturalHeight })
            })
        } else {
          // Fallback for browsers without decode() or sync decoding
          img.onload = () => {
            setImageSrc(src)
            setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight })
            setIsLoading(false)
            onLoad?.({ width: img.naturalWidth, height: img.naturalHeight })
          }
        }
      }

      img.onerror = () => {
        setIsLoading(false)
        // Let the parent swap `src` (e.g. fallback chain) without flashing error UI
        if (onError) {
          onError()
          return
        }
        setHasError(true)
      }

      img.src = src
      loadImage()
    }
  }, [src, shouldUseLazy, shouldLoad, imageSrc, onLoad, onError, decoding, fetchPriority])

  // Get aspect ratio class based on prop
  const getAspectRatioClass = () => {
    switch (aspectRatio) {
      case 'auto': {
        // Use 4/3 as fallback while loading to prevent skeleton collapse
        // Once loaded, natural dimensions will be used via inline style
        if (isLoading && !imageDimensions) {
          return 'aspect-[4/3]'
        }
        return '' // No aspect ratio constraint - use natural dimensions
      }
      case 'fill': {
        return ''
      }
      case '1/1': {
        return 'aspect-square'
      }
      case '4/3': {
        return 'aspect-[4/3]'
      }
      case '3/4': {
        return 'aspect-[3/4]'
      }
      case '16/9': {
        return 'aspect-video'
      }
      case '9/16': {
        return 'aspect-[9/16]'
      }
      case '2/3': {
        return 'aspect-[2/3]'
      }
      case '3/2': {
        return 'aspect-[3/2]'
      }
      case '5/4': {
        return 'aspect-[5/4]'
      }
      case '21/9': {
        return 'aspect-[21/9]'
      }
      case '9/21': {
        return 'aspect-[9/21]'
      }
      default: {
        return 'aspect-video'
      }
    }
  }

  if (!src) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-muted p-8',
          getAspectRatioClass(),
          containerClassName,
          className
        )}
        {...props}
      >
        <span className="text-sm text-muted-foreground">{fallbackText}</span>
      </div>
    )
  }

  if (hasError) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-muted p-8',
          getAspectRatioClass(),
          containerClassName,
          className
        )}
        {...props}
      >
        <span className="text-sm text-muted-foreground">{errorText}</span>
      </div>
    )
  }

  // Calculate inline aspect ratio style for 'auto' mode when dimensions are known
  const aspectRatioStyle =
    aspectRatio === 'auto' && imageDimensions
      ? { aspectRatio: `${imageDimensions.width} / ${imageDimensions.height}` }
      : undefined

  return (
    <div
      className={cn('a63-Image relative', getAspectRatioClass(), className, containerClassName)}
      data-slot="image"
      ref={shouldUseLazy ? lazyRef : undefined}
      style={aspectRatioStyle}
      {...props}
    >
      {isLoading && showSkeleton && (
        // The system placeholder: its own fill and shimmer, so it still reads as
        // loading on a muted card, where a pulse of the same muted fill did not.
        // The corner comes from the container, which may be rounder or square.
        <Skeleton
          className={cn('absolute inset-0 size-full rounded-[inherit]', skeletonClassName)}
        />
      )}
      {imageSrc && (
        <ImageDisplay
          alt={alt}
          aspectRatio={aspectRatio}
          imageClassName={imageClassName}
          imageDimensions={imageDimensions}
          imageSrc={imageSrc}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      )}
    </div>
  )
}

// Separate component to reduce complexity
interface ImageDisplayProps {
  alt?: string
  aspectRatio: AspectRatio
  imageClassName?: string
  imageDimensions: { width: number; height: number } | null
  imageSrc: string
  isMobile: boolean
  reducedMotion: boolean
}

const ImageDisplayComponent = ({
  imageSrc,
  alt,
  imageClassName,
  aspectRatio,
  imageDimensions,
  isMobile,
  reducedMotion,
}: ImageDisplayProps) => {
  // Check if this image has already been animated using module-level cache
  const hasAnimatedBefore = animatedImagesCache.has(imageSrc)
  const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    // If not animated before, mark it as animated after the animation duration
    if (!hasAnimatedBefore) {
      animationTimerRef.current = setTimeout(() => {
        animatedImagesCache.add(imageSrc)
      }, 500) // Match animation duration
    }

    return () => {
      if (animationTimerRef.current) {
        clearTimeout(animationTimerRef.current)
      }
    }
  }, [imageSrc, hasAnimatedBefore])

  // Determine if we should skip animation
  // Skip if: already animated before, reduced motion enabled, or on mobile
  const skipAnimation = hasAnimatedBefore || reducedMotion || isMobile

  // For auto aspect ratio, use native img element for natural sizing
  if (aspectRatio === 'auto') {
    return skipAnimation ? (
      <img
        alt={alt || 'Image'}
        className={cn('h-auto w-full object-cover', imageClassName)}
        decoding="async"
        height={imageDimensions?.height ?? 600}
        src={imageSrc}
        style={{ pointerEvents: 'none' }}
        width={imageDimensions?.width ?? 800}
      />
    ) : (
      <motion.img
        alt={alt || 'Image'}
        animate={{ opacity: 1, scale: 1 }}
        className={cn('h-auto w-full object-cover', imageClassName)}
        decoding="async"
        height={imageDimensions?.height ?? 600}
        initial={IMAGE_REVEAL_INITIAL}
        src={imageSrc}
        style={{ pointerEvents: 'none' }}
        transition={IMAGE_REVEAL_TRANSITION}
        width={imageDimensions?.width ?? 800}
      />
    )
  }

  // For fixed aspect ratios, use background image approach
  return (
    <div aria-label={alt || 'Image'} className="absolute inset-0 overflow-hidden" role="img">
      {skipAnimation ? (
        // Static for mobile/reduced motion/already animated - no animation conflicts
        <div
          className={cn('absolute inset-0 bg-cover bg-center bg-no-repeat', imageClassName)}
          style={{
            backgroundImage: `url("${imageSrc}")`,
            pointerEvents: 'none',
          }}
        />
      ) : (
        // Framer Motion for desktop - but only animate on initial load
        <motion.div
          animate={IMAGE_REVEAL_ANIMATE}
          className={cn('absolute inset-0 bg-cover bg-center bg-no-repeat', imageClassName)}
          initial={IMAGE_REVEAL_INITIAL}
          style={{
            backgroundImage: `url("${imageSrc}")`,
            pointerEvents: 'none',
          }}
          transition={IMAGE_REVEAL_TRANSITION}
        />
      )}
    </div>
  )
}

// Memoize ImageDisplay to prevent re-renders when parent re-renders
const ImageDisplay = memo(ImageDisplayComponent, (prevProps, nextProps) => {
  // Only re-render if imageSrc actually changed
  return (
    prevProps.imageSrc === nextProps.imageSrc &&
    prevProps.aspectRatio === nextProps.aspectRatio &&
    prevProps.isMobile === nextProps.isMobile &&
    prevProps.reducedMotion === nextProps.reducedMotion
  )
})

type ResponsiveImageProps = ImageProps & { src: string }

/**
 * The native path for `srcSet` and `sources`: a `<picture>` the browser
 * resolves itself, so the right candidate loads, and the image can be the
 * page's LCP element. `lazy` maps to `loading="lazy"`.
 */
const ResponsiveImage = ({
  src,
  srcSet,
  sizes,
  sources,
  alt,
  aspectRatio = '16/9',
  className,
  containerClassName,
  imageClassName,
  lazy = true,
  priority,
  forceNoLazy,
  fallbackText: _fallbackText,
  rootMargin: _rootMargin,
  decoding = 'async',
  fetchPriority = 'auto',
  errorText = 'Failed to load image',
  showSkeleton = true,
  skeletonClassName,
  onLoad,
  onError,
  style,
  ...props
}: ResponsiveImageProps) => {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const natural = aspectRatio === 'auto'
  const ratioStyle =
    natural || aspectRatio === 'fill' ? undefined : { aspectRatio: aspectRatio.replace('/', ' / ') }

  return (
    <div
      className={cn(
        'a63-Image relative',
        !natural && 'overflow-hidden',
        className,
        containerClassName
      )}
      data-slot="image"
      style={{ ...ratioStyle, ...style }}
      {...props}
    >
      {isLoading && showSkeleton && !hasError && (
        // The system placeholder: its own fill and shimmer, so it still reads as
        // loading on a muted card, where a pulse of the same muted fill did not.
        // The corner comes from the container, which may be rounder or square.
        <Skeleton
          className={cn('absolute inset-0 size-full rounded-[inherit]', skeletonClassName)}
        />
      )}
      {hasError ? (
        <div className="absolute inset-0 flex items-center justify-center bg-muted p-8">
          <span className="text-sm text-muted-foreground">{errorText}</span>
        </div>
      ) : (
        <picture>
          {sources?.map(source => (
            <source
              key={`${source.media ?? ''}|${source.type ?? ''}|${source.srcSet}`}
              media={source.media}
              sizes={source.sizes}
              srcSet={source.srcSet}
              type={source.type}
            />
          ))}
          <img
            alt={alt ?? ''}
            className={cn(
              natural ? 'h-auto w-full' : 'absolute inset-0 h-full w-full object-cover',
              imageClassName
            )}
            decoding={decoding}
            fetchPriority={fetchPriority}
            loading={lazy && !priority && !forceNoLazy ? 'lazy' : 'eager'}
            onError={() => {
              setIsLoading(false)
              if (onError) {
                onError()
                return
              }
              setHasError(true)
            }}
            onLoad={event => {
              setIsLoading(false)
              const img = event.currentTarget
              onLoad?.({ width: img.naturalWidth, height: img.naturalHeight })
            }}
            sizes={sizes}
            src={src}
            srcSet={srcSet}
          />
        </picture>
      )}
    </div>
  )
}

// Export a default version for easier imports
export default Image
