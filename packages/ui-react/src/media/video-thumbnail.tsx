/**
 * VideoThumbnail — a silent video preview for tiles and grids.
 *
 * `playback` picks how it moves:
 * - `auto` (default): plays while ≥25% visible, pauses off-screen, loops silently.
 * - `hover`: shows the poster and plays only while the pointer is over it.
 * - `still`: never plays. With a `poster` it draws only the poster, through
 *   `Image` (skeleton, fade, error state), so a grid of videos costs one picture
 *   each and nothing is fetched until a tile is near the viewport.
 *
 * Reduced motion never autoplays. The video fades in on its first frame
 * (matching Image's reveal), has no controls and plays inline on phones.
 *
 * iPhone Safari does not preload video, so a tile without a `poster` stays blank
 * until it plays: give grids a poster.
 */

import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { IMAGE_MOTION } from '../lib/component-motion/image.generated'
import { cn } from '../lib/cn'
import { useReducedMotion } from './hooks/use-reduced-motion'
import { Image } from './image'

/** The fade of the first frame: Image's reveal, so a video tile and a photo tile arrive alike. */
const REVEAL_TRANSITION = IMAGE_MOTION.reveal
const STILL_TRANSITION = { duration: 0 }

/** Map file extension to MIME type for <source type="...">. */
const VIDEO_MIME: Record<string, string> = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  ogg: 'video/ogg',
  mov: 'video/quicktime',
}

/** Matches common video file extensions at the end of a URL's path. */
const VIDEO_SRC_REGEX = /\.(mp4|webm|ogg|mov)$/i

/** The URL's path without its query or fragment, so `clip.webm?v=2#t=1` ends in `.webm`. */
function srcPath(src: string): string {
  return src.split(/[?#]/, 1)[0] ?? src
}

/** True when the src looks like a video file. */
export function isVideoSrc(src?: string): boolean {
  if (!src) {
    return false
  }
  return VIDEO_SRC_REGEX.test(srcPath(src))
}

/** The MIME type for a video URL, from its extension; `video/mp4` when unknown. */
function videoMimeType(src: string): string {
  const extension = srcPath(src).split('.').pop()?.toLowerCase() ?? ''
  return VIDEO_MIME[extension] ?? 'video/mp4'
}

export type VideoThumbnailPlayback = 'auto' | 'hover' | 'still'

export interface VideoThumbnailProps {
  className?: string
  src: string
  /** MIME type of `src`. Taken from the file extension when left out. */
  type?: string
  /** A still to show before the video plays, and instead of it with `playback="still"`. */
  poster?: string
  /** Names the preview for assistive technology when it is drawn as a poster. */
  alt?: string
  /**
   * `auto` plays while in view (default), `hover` plays while the pointer is over
   * it, `still` never plays.
   */
  playback?: VideoThumbnailPlayback
}

export function VideoThumbnail({
  src,
  type,
  poster,
  alt,
  playback = 'auto',
  className,
}: VideoThumbnailProps) {
  if (playback === 'still' && poster) {
    return (
      <Image alt={alt} aspectRatio="fill" className={cn('h-full w-full', className)} src={poster} />
    )
  }
  return (
    <PlayingThumbnail
      className={className}
      playback={playback}
      poster={poster}
      src={src}
      type={type}
    />
  )
}

function PlayingThumbnail({
  src,
  type,
  poster,
  playback,
  className,
}: Omit<VideoThumbnailProps, 'alt' | 'playback'> & { playback: VideoThumbnailPlayback }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const isVisibleRef = useRef(false)
  const isHoveredRef = useRef(false)
  // A poster is a frame to show at once, so there is nothing to fade in.
  const [revealed, setRevealed] = useState(Boolean(poster))
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const video = videoRef.current
    if (!video) {
      return
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const shouldPlay = () => {
      if (motionQuery.matches || playback === 'still') {
        return false
      }
      return playback === 'hover' ? isHoveredRef.current : isVisibleRef.current
    }

    const sync = () => {
      if (shouldPlay()) {
        video.play().catch(() => {
          // Autoplay blocked by browser policy — silently no-op.
        })
      } else {
        video.pause()
      }
    }

    const observer = new IntersectionObserver(
      entries => {
        const entry = entries.at(0)
        isVisibleRef.current = entry?.isIntersecting ?? false
        sync()
      },
      { threshold: 0.25 }
    )

    const handlePointerEnter = () => {
      isHoveredRef.current = true
      sync()
    }
    const handlePointerLeave = () => {
      isHoveredRef.current = false
      sync()
    }

    // Fade in when the video has enough data to display a frame
    const handleCanPlay = () => setRevealed(true)
    video.addEventListener('canplay', handleCanPlay)
    if (playback === 'hover') {
      video.addEventListener('pointerenter', handlePointerEnter)
      video.addEventListener('pointerleave', handlePointerLeave)
    }

    motionQuery.addEventListener('change', sync)
    observer.observe(video)

    // If already loaded (cached), reveal immediately
    if (video.readyState >= 3) {
      setRevealed(true)
    }

    return () => {
      observer.disconnect()
      motionQuery.removeEventListener('change', sync)
      video.removeEventListener('canplay', handleCanPlay)
      video.removeEventListener('pointerenter', handlePointerEnter)
      video.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [playback])

  return (
    <motion.video
      animate={{ opacity: revealed ? 1 : 0 }}
      className={cn('a63-VideoThumbnail', className)}
      data-playback={playback}
      data-slot="video-thumbnail"
      initial={false}
      loop
      muted
      playsInline
      poster={poster}
      // A video that waits for the pointer or never plays should not fetch until asked.
      preload={playback === 'auto' ? 'auto' : poster ? 'none' : 'metadata'}
      ref={videoRef}
      transition={reducedMotion ? STILL_TRANSITION : REVEAL_TRANSITION}
    >
      <source src={src} type={type ?? videoMimeType(src)} />
    </motion.video>
  )
}
