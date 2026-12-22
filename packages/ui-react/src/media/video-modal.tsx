import { LoaderCircle, Maximize } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '../lib/cn'
import { Image } from './image'
import { Video } from './video'
import { VideoDialog } from './video-dialog'

export type VideoModalInteractionMode = 'autoplay' | 'lightbox'

export interface VideoModalProps {
  /** Alt text for accessibility */
  alt?: string
  /** Aspect ratio for the video container */
  aspectRatio?: string
  /** Additional CSS classes */
  className?: string
  /** Whether to use Vimeo instead of local video */
  isVimeo?: boolean
  /** Interaction mode - autoplay starts playing immediately */
  mode?: VideoModalInteractionMode
  /** Title for modal dialog */
  title: string
  /** Video sources for both preview and modal */
  videoSources?: Array<{
    src: string
    type?: string // Make type optional for auto-detection
  }>
  /** Vimeo video ID for external hosting */
  vimeoId?: string
  /** Vimeo thumbnail URL */
  vimeoThumbnail?: string
}

/** The glyph inside the full-screen trigger. Decorative: the trigger button carries the name. */
const MaximizeGlyph = () => {
  return (
    <span aria-hidden="true" className="a63-VideoModal-plate">
      <span className="a63-VideoModal-ring">
        <Maximize className="a63-VideoModal-glyph" />
      </span>
    </span>
  )
}

export const VideoModal = ({
  videoSources = [],
  title,
  className,
  mode = 'autoplay',
  aspectRatio = 'aspect-[21/9]',
  alt,
  vimeoId,
  isVimeo = false,
  vimeoThumbnail,
}: VideoModalProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const previewIframeRef = useRef<HTMLIFrameElement>(null)
  const [isPlaying, setIsPlaying] = useState(mode === 'autoplay' && !isVimeo)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [hasInitialized, setHasInitialized] = useState(false)
  const playPromiseRef = useRef<Promise<void> | null>(null)

  const handleVideoError = useCallback(() => {
    setIsPlaying(false)
  }, [])

  const handleVideoLoad = useCallback(() => {
    const video = videoRef.current
    if (!video || hasInitialized || isVimeo) {
      return
    }

    if (mode === 'autoplay') {
      // Set preview time to 10 seconds for interesting content
      video.currentTime = 10
      setHasInitialized(true)
    }
  }, [mode, hasInitialized, isVimeo])

  useEffect(() => {
    const video = videoRef.current
    if (!video || isVimeo) {
      return
    }

    video.addEventListener('loadeddata', handleVideoLoad)
    video.addEventListener('error', handleVideoError)

    return () => {
      video.removeEventListener('loadeddata', handleVideoLoad)
      video.removeEventListener('error', handleVideoError)
    }
  }, [handleVideoLoad, handleVideoError, isVimeo])

  useEffect(() => {
    const video = videoRef.current
    if (!video || isVimeo) {
      return
    }

    // Cleanup previous play promise
    if (playPromiseRef.current) {
      playPromiseRef.current.catch(() => {
        // Ignore errors from cancelled play promises
      })
    }

    // Pause background video when modal is open
    if (isModalOpen) {
      video.pause()
      return
    }

    if (isPlaying && hasInitialized) {
      playPromiseRef.current = video.play().catch(() => {
        setIsPlaying(false)
      })
    } else {
      video.pause()
    }

    // Cleanup on unmount
    return () => {
      if (playPromiseRef.current) {
        playPromiseRef.current.catch(() => {
          // Ignore errors from cancelled play promises
        })
      }
    }
  }, [isPlaying, isModalOpen, hasInitialized, isVimeo])

  // Handle Vimeo preview play/pause when modal opens/closes
  useEffect(() => {
    if (isVimeo && previewIframeRef.current && mode === 'autoplay') {
      const iframe = previewIframeRef.current

      if (isModalOpen) {
        // Pause video using postMessage API
        iframe.contentWindow?.postMessage('{"method":"pause"}', '*')
      } else {
        // Resume video using postMessage API
        iframe.contentWindow?.postMessage('{"method":"play"}', '*')
      }
    }
  }, [isModalOpen, isVimeo, mode])

  const handleModalOpenChange = useCallback((open: boolean) => {
    setIsModalOpen(open)
  }, [])

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setIsModalOpen(true)
    }
  }, [])

  const renderPreviewContent = () => {
    if (isVimeo && vimeoId) {
      // For autoplay mode, show embedded Vimeo player with skeleton background
      if (mode === 'autoplay') {
        return (
          <div className="a63-VideoModal-preview relative h-full w-full overflow-hidden">
            <iframe
              allow="autoplay; fullscreen; picture-in-picture"
              className="absolute inset-0 h-full w-full"
              frameBorder="0"
              ref={previewIframeRef}
              src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1&loop=1&muted=1&controls=0&background=1&quality=auto&transparent=0&api=1`}
              style={{
                pointerEvents: 'none',
                width: '100vw',
                height: '56.25vw', // 16:9 aspect ratio
                minHeight: '100%',
                minWidth: '177.78vh', // 16:9 aspect ratio
                transform: 'translate(-50%, -50%)',
                position: 'absolute',
                top: '50%',
                left: '50%',
              }}
              title={`${title} preview`}
            />
          </div>
        )
      }
      if (vimeoThumbnail) {
        // For lightbox mode, show thumbnail
        return (
          <Image
            alt={alt || `${title} video thumbnail`}
            className="h-full w-full"
            imageClassName="a63-VideoModal-preview object-cover"
            src={vimeoThumbnail}
          />
        )
      }
    }

    if (!isVimeo && videoSources.length > 0) {
      return (
        <Video
          className="a63-VideoModal-preview h-full w-full object-cover"
          fallbackText="Your browser does not support the video tag."
          ref={videoRef}
          sources={videoSources}
          style={{ display: 'block' }}
        />
      )
    }

    return (
      <div className="a63-VideoModal-empty flex h-full w-full items-center justify-center">
        No video available
      </div>
    )
  }

  return (
    <div
      className={cn(
        'a63-VideoModal relative h-full w-full overflow-hidden',
        aspectRatio,
        className
      )}
      data-slot="video-modal"
    >
      {/* Preview Content */}
      {renderPreviewContent()}

      {/* Video Dialog */}
      <VideoDialog
        isOpen={isModalOpen}
        isVimeo={isVimeo}
        onOpenChange={handleModalOpenChange}
        title={title}
        trigger={
          <button
            aria-label={`Watch full ${title.toLowerCase()}`}
            className="a63-VideoModal-trigger absolute inset-0 flex items-center justify-center"
            onKeyDown={handleKeyDown}
            type="button"
          >
            <MaximizeGlyph />
          </button>
        }
        videoSources={videoSources}
        vimeoId={vimeoId}
      />

      {/* Loading indicator */}
      {isPlaying && videoRef.current?.readyState === 0 && (
        <div className="a63-VideoModal-loading pointer-events-none absolute inset-0 flex items-center justify-center">
          <LoaderCircle className="a63-VideoModal-spinner animate-spin" />
        </div>
      )}
    </div>
  )
}
