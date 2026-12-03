import { ImageOff, RotateCw } from 'lucide-react'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { DEFAULT_MEDIA_LIGHTBOX_LABELS } from './labels'
import type { MediaLightboxItem, MediaLightboxLabels } from './types'

/**
 * The media's own box. Height comes from a variable the lightbox sets so the
 * picture fills the stage above the dock rather than a guessed viewport share.
 */
const MEDIA_BOX =
  'max-h-[var(--a63-media-lightbox-media-h,100%)] max-w-[min(92vw,1400px)] object-contain'

/**
 * A video has no shape the frame can know ahead of time, so its parent has no
 * definite height and a percentage cap resolves to nothing: a 720×1280 video
 * played at its own 1280px and ran off a laptop screen (#514). The slide is a
 * size container, so `cqh` is a height it can always resolve, and taking the
 * chrome insets off it keeps the native controls clear of the top bar and the
 * dock.
 */
const VIDEO_BOX =
  'max-h-[calc(100cqh-var(--a63-media-lightbox-inset-top,0px)-var(--a63-media-lightbox-inset-bottom,0px))] max-w-[min(92vw,1400px)] object-contain'

/** Matches the media box so a `srcSet` can pick a width instead of the wallpaper's native pixels. */
export const LIGHTBOX_IMAGE_SIZES = 'min(92vw, 1400px)'

/**
 * Resolves the source the lightbox should show for the caller's appearance map.
 */
export function resolveMediaSrc(
  item: MediaLightboxItem,
  appearance: 'light' | 'dark' | undefined
): string | undefined {
  if (item.lightSrc && item.darkSrc) {
    return appearance === 'light' ? item.lightSrc : item.darkSrc
  }
  return item.src ?? item.lightSrc ?? item.darkSrc
}

/**
 * The small stand-in for the same picture, if the caller supplied one.
 *
 * Mirrors `resolveMediaSrc` so a light/dark pair stays a light/dark pair at
 * thumbnail size — a strip that keeps showing the dark variant after the photo
 * has been switched to light is worse than no thumbnail at all.
 */
export function resolveThumbSrc(
  item: MediaLightboxItem,
  appearance: 'light' | 'dark' | undefined
): string | undefined {
  if (item.thumbLightSrc && item.thumbDarkSrc) {
    return appearance === 'light' ? item.thumbLightSrc : item.thumbDarkSrc
  }
  return item.thumbSrc ?? item.thumbLightSrc ?? item.thumbDarkSrc
}

/** Whether pinch, double-tap, wheel and the zoom buttons apply to this item. */
export function isZoomable(item: MediaLightboxItem | undefined): boolean {
  if (!item) {
    return false
  }
  // A video's own controls are the point of it, and a zoomed video would
  // put them off screen; neither a `render` page nor a video zooms unless
  // the caller opts in.
  return item.zoomable ?? (!item.render && item.kind !== 'video')
}

/**
 * Lets the preset learn which items failed to load, so it can keep the chrome
 * up over them: an error with the controls faded away leaves a screen with
 * nothing on it to tap (#406). Outside the preset nobody listens.
 */
export const MediaErrorReporterContext = createContext<
  ((id: string, failed: boolean) => void) | null
>(null)

/**
 * The box `render` content sits in. It scrolls when the content is larger than
 * the slide, which makes it a scroll container — and the browser takes the
 * pointer for its own pan inside a scroll container whatever `touch-none` the
 * track above it sets, so a horizontal swipe on a `render` slide never reached
 * the track (#544). It only gives the browser the axes it can actually
 * scroll, and keeps the rest for paging and pull-to-dismiss.
 */
function CustomBox({ children }: { children: ReactNode }): ReactElement {
  const boxRef = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState<{ x: boolean; y: boolean }>({ x: false, y: false })

  useEffect(() => {
    const box = boxRef.current
    if (!box) {
      return
    }
    const measure = () => {
      const x = box.scrollWidth > box.clientWidth
      const y = box.scrollHeight > box.clientHeight
      setScrolls(current => (current.x === x && current.y === y ? current : { x, y }))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      return
    }
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    for (const child of box.children) {
      observer.observe(child)
    }
    return () => {
      observer.disconnect()
    }
  }, [children])

  return (
    // As wide and tall as the slide allows, no more: the photo's 92vw cap
    // would clip content sized to the slide (`100cqw`) by the gutter.
    <div
      className={cn(
        'max-h-full max-w-full overflow-auto',
        scrolls.x && scrolls.y
          ? 'touch-pan-x touch-pan-y'
          : scrolls.y
            ? 'touch-pan-y'
            : scrolls.x
              ? 'touch-pan-x'
              : 'touch-none'
      )}
      data-scrolls={scrolls.x && scrolls.y ? 'both' : scrolls.y ? 'y' : scrolls.x ? 'x' : 'none'}
      data-slot="media-lightbox-custom"
      ref={boxRef}
    >
      {children}
    </div>
  )
}

/**
 * What a photo that failed to load shows instead of the browser's broken-image
 * glyph and its alt text (#406). It draws its own dark backplate, so it reads
 * on the black phone stage, the themed backdrop above `sm`, and a thumbnail
 * alike. Retry remounts the photo, which asks the server again.
 */
function MediaError({
  compact,
  labels,
  onRetry,
}: {
  /** Over a thumbnail that did load: a small notice, not a panel. */
  compact: boolean
  labels: Pick<MediaLightboxLabels, 'imageError' | 'retry'>
  onRetry: () => void
}): ReactElement {
  return (
    <div
      className={cn(
        'a63-media-lightbox-on-media pointer-events-auto flex items-center rounded-2xl text-sm',
        compact
          ? 'absolute inset-x-0 bottom-3 mx-auto w-max max-w-[calc(100%-1.5rem)] gap-2 py-1.5 ps-3 pe-1.5'
          : 'flex-col gap-3 px-6 py-5 text-center'
      )}
      data-slot="media-lightbox-error"
      role="alert"
    >
      <ImageOff aria-hidden className={cn('shrink-0', compact ? 'size-4' : 'size-8')} />
      <span className="min-w-0">{labels.imageError}</span>
      <button
        className={cn(
          'flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 font-medium outline-none',
          'border border-[var(--a63-lightbox-on-media-border)] bg-[var(--a63-lightbox-on-media-surface-hover)]',
          'focus-visible:outline-2 focus-visible:outline-(--a63-lightbox-on-media-ring) focus-visible:outline-solid'
        )}
        data-slot="media-lightbox-retry"
        onClick={onRetry}
        type="button"
      >
        <RotateCw aria-hidden className="size-4" />
        {labels.retry}
      </button>
    </div>
  )
}

/** Is there anything to show for this item at all? */
export function hasMedia(item: MediaLightboxItem, src: string | undefined): boolean {
  if (item.render) {
    return true
  }
  if (item.kind === 'video') {
    return Boolean(item.sources?.length)
  }
  return Boolean(src)
}

/**
 * The media itself: an image, a video, or whatever the caller handed over.
 *
 * The lightbox has no opinion about `render` content beyond boxing it, which is
 * what makes a 3D viewer or an embed as ordinary here as a photo.
 */
export function SlideMedia({
  active,
  filled,
  item,
  labels = DEFAULT_MEDIA_LIGHTBOX_LABELS,
  src,
  thumbSrc,
}: {
  active: boolean
  labels?: Pick<MediaLightboxLabels, 'imageError' | 'retry'>
  /** The frame knows its own shape, so the media can simply fill it. */
  filled?: boolean
  item: MediaLightboxItem
  src: string | undefined
  thumbSrc?: string
}): ReactElement | null {
  const reportError = useContext(MediaErrorReporterContext)
  const [failed, setFailed] = useState(false)
  // Bumped by Retry: a new key mounts a new `<img>`, which requests `src` again.
  const [attempt, setAttempt] = useState(0)
  const [thumbFailed, setThumbFailed] = useState(false)

  // A new source is a fresh start, whatever the last one did.
  useEffect(() => {
    setFailed(false)
    setThumbFailed(false)
  }, [src, thumbSrc])

  useEffect(() => {
    if (!failed) {
      return
    }
    reportError?.(item.id, true)
    return () => {
      reportError?.(item.id, false)
    }
  }, [failed, item.id, reportError])

  if (item.render) {
    return <CustomBox>{item.render}</CustomBox>
  }

  if (item.kind === 'video') {
    if (!item.sources?.length) {
      return null
    }
    return (
      // eslint-disable-next-line jsx-a11y/media-has-caption -- captions are the caller's to supply through `tracks`; nothing here can invent them.
      <video
        aria-label={item.alt}
        className={VIDEO_BOX}
        controls
        data-slot="media-lightbox-video"
        // Controls are the point of a video; the gallery's own drag and pull
        // gestures stand down over it.
        data-a63-no-drag=""
        playsInline
        poster={item.poster}
        preload={active ? 'metadata' : 'none'}
      >
        {item.sources.map(source => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </video>
    )
  }

  if (!src) {
    return null
  }

  const showsThumb = Boolean(filled && thumbSrc && thumbSrc !== src && !thumbFailed)

  if (failed) {
    const retry = () => {
      setFailed(false)
      setAttempt(current => current + 1)
    }
    if (!showsThumb) {
      return <MediaError compact={false} labels={labels} onRetry={retry} />
    }
    return (
      <>
        <img
          alt=""
          aria-hidden
          className="absolute inset-0 size-full object-contain"
          data-slot="media-lightbox-placeholder"
          decoding="async"
          draggable={false}
          src={thumbSrc}
        />
        <MediaError compact labels={labels} onRetry={retry} />
      </>
    )
  }

  const photo = (
    <img
      alt={item.alt}
      // Positioned when it shares the box with a placeholder: a positioned
      // element paints above unpositioned content in the same stacking context
      // whatever the DOM order, so leaving this one static buried the real
      // photograph under its own thumbnail.
      className={filled ? 'absolute inset-0 size-full object-contain' : MEDIA_BOX}
      data-slot="media-lightbox-image"
      decoding="async"
      draggable={false}
      fetchPriority={active ? 'high' : 'low'}
      key={attempt}
      loading={active ? 'eager' : 'lazy'}
      onError={() => {
        setFailed(true)
      }}
      sizes={item.sizes ?? LIGHTBOX_IMAGE_SIZES}
      src={src}
      srcSet={item.srcSet}
    />
  )

  if (!showsThumb) {
    return photo
  }

  return (
    <>
      {/*
        The same picture at a couple of kilobytes, filling the frame the photo
        is about to fill. It needs no fading out: the photo lands on exactly
        this rect and covers it, so the only thing the eye catches is the
        picture getting sharper.
      */}
      <img
        alt=""
        aria-hidden
        className="absolute inset-0 size-full object-contain"
        data-slot="media-lightbox-placeholder"
        decoding="async"
        draggable={false}
        onError={() => {
          setThumbFailed(true)
        }}
        src={thumbSrc}
      />
      {photo}
    </>
  )
}
