import { DocExample } from '@atom63/mdx/blocks'
import {
  Image,
  MediaLightbox,
  type MediaLightboxAppearance,
  type MediaLightboxItem,
  useMediaLightbox,
} from '@atom63/ui-react/media'
import { useRef, useState } from 'react'

const wallpaper = (id: string, title: string): MediaLightboxItem => ({
  alt: `${title} wallpaper`,
  caption: title,
  darkSrc: `/lightbox/${id}-dark.webp`,
  id,
  lightSrc: `/lightbox/${id}-light.webp`,
  thumbDarkSrc: `/lightbox/${id}-dark-thumb.webp`,
  thumbLightSrc: `/lightbox/${id}-light-thumb.webp`,
  title,
})

/** Three pictures with a light and a dark version, and a dense screenshot worth zooming into. */
const items: MediaLightboxItem[] = [
  wallpaper('daybreak', 'Daybreak'),
  wallpaper('pleats', 'Pleats'),
  wallpaper('ridgeline', 'Ridgeline'),
  {
    alt: 'The OS63 desktop with its windows open',
    caption: 'OS63',
    id: 'os63',
    src: '/landing/os63.webp',
    thumbSrc: '/lightbox/os63-thumb.webp',
    title: 'OS63',
  },
]

const code = `const lightbox = useMediaLightbox(items.length, {
  getOrigin: index => tiles.current.get(items[index].id) ?? null,
})
const [appearance, setAppearance] = useState({})

<MediaLightbox
  appearance={appearance}
  index={lightbox.index}
  items={items}
  onAppearanceChange={(id, next) => setAppearance({ ...appearance, [id]: next })}
  onIndexChange={lightbox.setIndex}
  onOpenChange={open => {
    if (!open) lightbox.close()
  }}
  open={lightbox.isOpen}
  origin={lightbox.origin}
  thumbnails
  transition={lightbox.transition}
/>`

/** The gallery at the top of the Lightbox page: the real viewer, to open on a phone or a desktop. */
export function LightboxPlayground() {
  const tiles = useRef(new Map<string, HTMLElement>())
  const lightbox = useMediaLightbox(items.length, {
    getOrigin: index => tiles.current.get(items[index]?.id ?? '') ?? null,
  })
  const [appearance, setAppearance] = useState<Record<string, MediaLightboxAppearance>>({
    daybreak: 'light',
    pleats: 'light',
    ridgeline: 'light',
  })

  return (
    <DocExample code={code} title="Open a picture">
      <div className="grid w-full grid-cols-2 gap-item">
        {items.map((item, index) => (
          <button
            aria-label={`View ${item.title}`}
            className="relative aspect-[16/10] cursor-zoom-in overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            key={item.id}
            onClick={event => {
              lightbox.openAt(index, event.currentTarget)
            }}
            ref={element => {
              if (element) {
                tiles.current.set(item.id, element)
              } else {
                tiles.current.delete(item.id)
              }
            }}
            type="button"
          >
            <Image
              alt=""
              aspectRatio="fill"
              className="size-full"
              src={
                item.thumbSrc ??
                (appearance[item.id] === 'dark' ? item.thumbDarkSrc : item.thumbLightSrc) ??
                ''
              }
            />
          </button>
        ))}
      </div>

      <MediaLightbox
        appearance={appearance}
        index={lightbox.index}
        items={items}
        onAppearanceChange={(id, next) => {
          setAppearance(current => ({ ...current, [id]: next }))
        }}
        onIndexChange={lightbox.setIndex}
        onOpenChange={open => {
          if (!open) {
            lightbox.close()
          }
        }}
        open={lightbox.isOpen}
        origin={lightbox.origin}
        thumbnails
        transition={lightbox.transition}
      />
    </DocExample>
  )
}
