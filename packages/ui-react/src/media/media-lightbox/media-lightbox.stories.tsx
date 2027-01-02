import { Button, ScrollableList } from '@atom63/ui-react'
import { MediaLightbox, useMediaLightbox } from '@atom63/ui-react/media'
import { Lightbox } from '@atom63/ui-react/media/lightbox'
import type { MediaLightboxAppearance, MediaLightboxItem } from '@atom63/ui-react/media'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Download, Info, Star } from 'lucide-react'
import { useRef, useState } from 'react'

const GALLERY: MediaLightboxItem[] = [
  {
    alt: 'Rolling hills at dusk',
    href: 'https://example.com/hills',
    id: 'hills',
    src: 'https://picsum.photos/id/1015/1600/900',
    title: 'Hills',
  },
  {
    alt: 'A quiet harbour',
    id: 'harbour',
    src: 'https://picsum.photos/id/1016/1600/900',
    title: 'Harbour',
  },
  {
    alt: 'Forest canopy from below',
    id: 'canopy',
    src: 'https://picsum.photos/id/1018/1600/900',
    title: 'Canopy',
  },
]

const VARIANT_GALLERY: MediaLightboxItem[] = [
  {
    alt: 'Ribbon wallpaper',
    darkSrc: 'https://picsum.photos/id/1024/1600/900?grayscale',
    id: 'ribbon',
    lightSrc: 'https://picsum.photos/id/1024/1600/900',
    title: 'Ribbon',
  },
]

/** Seven wide wallpapers with a light and a dark source each, like the atom63.io home page. */
const WALLPAPERS: MediaLightboxItem[] = [
  ['ribbon', 'Ribbon', 1015],
  ['harbour', 'Harbour', 1016],
  ['canopy', 'Canopy', 1018],
  ['dunes', 'Dunes', 1036],
  ['summit', 'Summit', 1043],
  ['coast', 'Coast', 1044],
  ['meadow', 'Meadow', 1050],
].map(([id, title, photo]) => ({
  alt: `${String(title)} wallpaper`,
  caption: `${String(title)} — 2400 × 1350`,
  darkSrc: `https://picsum.photos/id/${String(photo)}/2400/1350?grayscale`,
  id: String(id),
  lightSrc: `https://picsum.photos/id/${String(photo)}/2400/1350`,
  thumbDarkSrc: `https://picsum.photos/id/${String(photo)}/240/135?grayscale`,
  thumbLightSrc: `https://picsum.photos/id/${String(photo)}/240/135`,
  title: String(title),
}))

/**
 * The atom63.io home page: a horizontal row of tiles that opens into the
 * lightbox with its thumbnail strip, each wallpaper switchable between light
 * and dark. This is the story to try the paging track on a phone.
 */
function WallpaperRow({ items }: { items: MediaLightboxItem[] }) {
  const tiles = useRef(new Map<string, HTMLElement>())
  // The row follows the gallery: each page turn scrolls the matching tile into
  // view behind the lightbox, and closing morphs back into it.
  const lightbox = useMediaLightbox(items.length, {
    getOrigin: index => tiles.current.get(items[index]?.id ?? '') ?? null,
  })
  const [appearance, setAppearance] = useState<Record<string, MediaLightboxAppearance>>({})

  return (
    <div className="p-6">
      <ScrollableList>
        <div className="flex gap-3 p-1">
          {items.map((item, itemIndex) => (
            <button
              aria-label={`View ${item.title}`}
              className="relative aspect-3/2 w-64 shrink-0 overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              key={item.id}
              onClick={event => {
                lightbox.openAt(itemIndex, event.currentTarget)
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
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url("${
                    appearance[item.id] === 'light' ? item.thumbLightSrc : item.thumbDarkSrc
                  }")`,
                }}
              />
            </button>
          ))}
        </div>
      </ScrollableList>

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
    </div>
  )
}

/**
 * Passing the clicked element as the zoom origin is what makes the enlarged
 * media grow out of the tile instead of appearing from nowhere.
 */
function Gallery({ items }: { items: MediaLightboxItem[] }) {
  const lightbox = useMediaLightbox(items.length)
  const [appearance, setAppearance] = useState<Record<string, MediaLightboxAppearance>>({})

  return (
    <div className="max-w-3xl p-6">
      <div className="grid grid-cols-3 gap-3">
        {items.map((item, itemIndex) => (
          <button
            aria-label={`View ${item.title}`}
            className="relative aspect-3/2 overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
            key={item.id}
            onClick={event => {
              lightbox.openAt(itemIndex, event.currentTarget)
            }}
            type="button"
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url("${
                  appearance[item.id] === 'light' ? item.lightSrc : (item.src ?? item.darkSrc)
                }")`,
              }}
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
        transition={lightbox.transition}
      />
    </div>
  )
}

/**
 * The caller's own controls: a row of actions in the dock and a details
 * button beside Close, both chosen per item. The chrome stays up with them,
 * the picture keeps clear of it, and they never page, zoom or close the viewer.
 */
function GalleryWithActions({ items }: { items: MediaLightboxItem[] }) {
  const lightbox = useMediaLightbox(items.length)
  const [starred, setStarred] = useState<Record<string, boolean>>({})
  const [details, setDetails] = useState(false)

  return (
    <div className="max-w-3xl p-6">
      <div className="grid grid-cols-3 gap-3">
        {items.map((item, itemIndex) => (
          <button
            aria-label={`View ${item.title}`}
            className="relative aspect-3/2 overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
            key={item.id}
            onClick={event => {
              lightbox.openAt(itemIndex, event.currentTarget)
            }}
            type="button"
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${item.src ?? ''}")` }}
            />
          </button>
        ))}
      </div>

      <MediaLightbox
        actions={item => (
          <>
            <Button
              aria-pressed={Boolean(starred[item.id])}
              onClick={() => {
                setStarred(current => ({ ...current, [item.id]: !current[item.id] }))
              }}
              size="sm"
              variant="overlay"
            >
              <Star aria-hidden />
              {starred[item.id] ? 'Starred' : 'Star'}
            </Button>
            {/* Per item: only a photo with a link offers a download. */}
            {item.href ? (
              <Button size="sm" variant="overlay">
                <Download aria-hidden />
                Download
              </Button>
            ) : null}
          </>
        )}
        index={lightbox.index}
        items={items.map(item =>
          details ? { ...item, caption: `${item.title} — ${item.alt}` } : item
        )}
        onIndexChange={lightbox.setIndex}
        onOpenChange={open => {
          if (!open) {
            lightbox.close()
          }
        }}
        open={lightbox.isOpen}
        origin={lightbox.origin}
        toolbar={item => (
          <Button
            aria-label={`Details for ${item.title}`}
            aria-pressed={details}
            onClick={() => {
              setDetails(current => !current)
            }}
            shape="round"
            size="icon-xl"
            variant="overlay"
          >
            <Info aria-hidden />
          </Button>
        )}
        transition={lightbox.transition}
      />
    </div>
  )
}

/** Tall pictures, the shape a dock covers most; only some of them have a caption. */
const PORTRAITS: MediaLightboxItem[] = [
  { caption: 'Poster A, the quiet one', id: 'poster-a', photo: 1025, title: 'Poster A' },
  { id: 'poster-b', photo: 1027, title: 'Poster B' },
  { caption: 'Poster C, the loud one', id: 'poster-c', photo: 1035, title: 'Poster C' },
].map(({ photo, ...item }) => ({
  ...item,
  alt: item.title,
  src: `https://picsum.photos/id/${String(photo)}/1200/1600`,
  thumbSrc: `https://picsum.photos/id/${String(photo)}/120/160`,
}))

/** A review: every picture gets a verdict, and is seen whole while it is given. */
function ReviewDock() {
  const [open, setOpen] = useState(true)
  const [index, setIndex] = useState(0)
  const [verdicts, setVerdicts] = useState<Record<string, string>>({})
  return (
    <div className="p-6">
      <Button
        onClick={() => {
          setOpen(true)
        }}
        variant="outline"
      >
        Review posters
      </Button>
      <MediaLightbox
        actions={item =>
          ['Drop', 'Rework', 'Pick'].map(verdict => (
            <Button
              aria-pressed={verdicts[item.id] === verdict}
              key={verdict}
              onClick={() => {
                setVerdicts(current => ({ ...current, [item.id]: verdict }))
              }}
              variant="overlay"
            >
              {verdict}
            </Button>
          ))
        }
        index={index}
        items={PORTRAITS}
        onIndexChange={setIndex}
        onOpenChange={setOpen}
        open={open}
        thumbnails
      />
    </div>
  )
}

function ComposedGallery({ items }: { items: MediaLightboxItem[] }) {
  const lightbox = useMediaLightbox(items.length)

  return (
    <div className="max-w-4xl p-6">
      <div className="grid grid-cols-3 gap-4">
        {items.map((item, itemIndex) => (
          <button
            className="group flex aspect-4/3 flex-col justify-end overflow-hidden rounded-2xl border border-border/60 bg-card p-4 text-left text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            key={item.id}
            onClick={event => {
              lightbox.openAt(itemIndex, event.currentTarget)
            }}
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(0, 0, 0, 0.04), rgba(0, 0, 0, 0.58)), url("${item.src ?? item.darkSrc}")`,
              backgroundPosition: 'center',
              backgroundSize: 'cover',
            }}
            type="button"
          >
            {/* The visible text is the name ("View Hills"), so what is seen is what is announced. */}
            <span className="text-xs tracking-[0.24em] text-on-media-foreground/70 uppercase">
              View
            </span>
            <span className="mt-2 text-lg font-medium text-on-media-foreground transition group-hover:translate-x-0.5">
              {item.title}
            </span>
          </button>
        ))}
      </div>

      <Lightbox.Root
        index={lightbox.index}
        items={items}
        onIndexChange={lightbox.setIndex}
        onOpenChange={open => {
          if (!open) {
            lightbox.close()
          }
        }}
        open={lightbox.isOpen}
        origin={lightbox.origin}
        transition={lightbox.transition}
      >
        <Lightbox.Portal>
          <Lightbox.Backdrop className="bg-media-stage/92 backdrop-blur-md" />
          <Lightbox.Content className="px-4 pt-4 pb-6 text-on-media-foreground sm:px-6">
            <Lightbox.Status />
            <div className="relative z-20 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 rounded-full border border-on-media-foreground/15 bg-on-media-foreground/10 px-4 py-3 backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <Lightbox.Close
                  render={
                    <button
                      className="rounded-full border border-on-media-foreground/15 bg-on-media-foreground/10 px-4 py-2 text-sm font-medium text-on-media-foreground transition hover:bg-on-media-foreground/20"
                      type="button"
                    >
                      Close
                    </button>
                  }
                />
                <Lightbox.Counter className="text-sm text-on-media-foreground/70" />
              </div>

              <div className="flex items-center gap-2">
                <Lightbox.Previous
                  render={
                    <button
                      className="rounded-full border border-on-media-foreground/15 bg-transparent px-4 py-2 text-sm font-medium text-on-media-foreground transition hover:bg-on-media-foreground/10 disabled:cursor-not-allowed disabled:opacity-50"
                      type="button"
                    >
                      Previous
                    </button>
                  }
                />
                <Lightbox.Next
                  render={
                    <button
                      className="rounded-full border border-on-media-foreground/15 bg-transparent px-4 py-2 text-sm font-medium text-on-media-foreground transition hover:bg-on-media-foreground/10 disabled:cursor-not-allowed disabled:opacity-50"
                      type="button"
                    >
                      Next
                    </button>
                  }
                />
              </div>
            </div>

            <Lightbox.Viewport className="relative z-10 min-h-0 flex-1 pt-6">
              <Lightbox.Slides>
                {slide => (
                  <Lightbox.Slide key={slide.item.id}>
                    <Lightbox.Frame className="shadow-[0_32px_80px_rgba(0,0,0,0.55)]">
                      <Lightbox.Zoom>
                        <Lightbox.Media />
                      </Lightbox.Zoom>
                    </Lightbox.Frame>
                  </Lightbox.Slide>
                )}
              </Lightbox.Slides>
            </Lightbox.Viewport>

            <div className="relative z-20 mx-auto flex w-full max-w-3xl justify-center px-4 pt-2">
              <Lightbox.Caption className="max-w-2xl text-center text-sm leading-6 text-on-media-foreground/72" />
            </div>
          </Lightbox.Content>
        </Lightbox.Portal>
      </Lightbox.Root>
    </div>
  )
}

/**
 * `render` items read as pages: a scrolling document and a sandboxed page.
 * Their chrome stays up, they have no zoom pair, and the slide is padded clear
 * of the chrome, so content sized `100cqw` by `100cqh` fills the clear area.
 */
const PAGE_ITEMS: MediaLightboxItem[] = [
  {
    alt: 'Release notes',
    id: 'notes',
    render: (
      <article
        className="h-[100cqh] w-[100cqw] max-w-2xl overflow-y-auto rounded-xl bg-(--a63-surface-panel) p-6 text-(--a63-text-primary)"
        data-a63-no-drag=""
      >
        <h2 className="mb-3 text-xl font-semibold">Release notes</h2>
        {Array.from({ length: 12 }, (_, paragraph) => (
          <p className="mb-3 text-sm text-(--a63-text-secondary)" key={paragraph}>
            A scrolling document inside the lightbox. Its chrome stays up while you read, the zoom
            pair is left out, and a drag here scrolls the text instead of paging.
          </p>
        ))}
      </article>
    ),
    title: 'Release notes',
  },
  {
    alt: 'A sandboxed page',
    id: 'page',
    render: (
      <iframe
        className="h-[100cqh] w-[100cqw] border-0 bg-(--a63-surface-panel)"
        sandbox="allow-scripts"
        srcDoc="<body style='margin:0;font:16px system-ui;background:#fff;color:#111;padding:24px'><h1>A light page</h1><p>Pointer moves over this frame never reach the lightbox, so its chrome stays up.</p></body>"
        title="A sandboxed page"
      />
    ),
    title: 'Page',
  },
  GALLERY[0] as MediaLightboxItem,
]

/**
 * A photo whose file does not load, next to one that does: the error panel
 * with Retry, and the chrome held up over it (#406).
 */
const BROKEN_ITEMS: MediaLightboxItem[] = [
  {
    alt: 'A photo that is not there',
    id: 'missing',
    src: '/missing-media-lightbox-photo.webp',
    title: 'Missing',
  },
  GALLERY[1] as MediaLightboxItem,
]

function OpenPages({ items = PAGE_ITEMS }: { items?: MediaLightboxItem[] }) {
  const [open, setOpen] = useState(true)
  const [index, setIndex] = useState(0)
  return (
    <div className="p-6">
      <Button
        onClick={() => {
          setOpen(true)
        }}
        variant="outline"
      >
        Open pages
      </Button>
      <MediaLightbox
        actions={() => (
          <Button size="sm" variant="overlay">
            <Star aria-hidden />
            Pick
          </Button>
        )}
        index={index}
        items={items}
        onIndexChange={setIndex}
        onOpenChange={setOpen}
        open={open}
      />
    </div>
  )
}

const meta = {
  title: 'UI React/MediaLightbox',
  component: MediaLightbox,
  // Full width: centred, a grid of tiles has no width to share out and the
  // tiles collapse to nothing, so there is nothing to click open.
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MediaLightbox>

export default meta

// Render-only stories: they build their own props, so no required args apply.
type Story = StoryObj

/* Opens the viewer from the first tile and waits out the zoom and the backdrop's
   fade, so the capture and axe see it settled. */
async function openFirstTile(canvasElement: HTMLElement): Promise<void> {
  const tile = canvasElement.querySelector<HTMLButtonElement>('button[aria-label^="View "]')
  if (!tile) throw new Error('Expected a tile to open')
  tile.click()
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (document.querySelector('[data-slot="media-lightbox-track"]')) break
    await new Promise(resolve => setTimeout(resolve, 20))
  }
  if (!document.querySelector('[data-slot="media-lightbox-track"]'))
    throw new Error('The viewer did not open')
  await new Promise<void>(resolve => setTimeout(resolve, 1000))
}

export const GalleryOfThree: Story = {
  render: () => <Gallery items={GALLERY} />,
}

export const SingleItem: Story = {
  render: () => <Gallery items={[GALLERY[0] as MediaLightboxItem]} />,
}

/* Opened: the viewer's light and dark switch, which only an item with both
   variants offers. */
export const LightAndDarkVariants: Story = {
  render: () => <Gallery items={VARIANT_GALLERY} />,
  play: async ({ canvasElement }) => openFirstTile(canvasElement),
}

/**
 * Mirrors the atom63.io home page: seven wide light/dark wallpapers opened from
 * a horizontal row, with the thumbnail strip. Drag, flick, or use the arrow
 * keys to page; on a phone, tap to show or hide the controls.
 */
export const HomePageRow: Story = {
  render: () => <WallpaperRow items={WALLPAPERS} />,
}

/**
 * `actions` puts the caller's buttons in a row in the bottom dock and
 * `toolbar` adds a control beside Close, both chosen per item. Star the photo:
 * the press does not page, zoom or close.
 */
/* Opened, so the caller's dock actions and details button show. */
export const WithActions: Story = {
  render: () => <GalleryWithActions items={GALLERY} />,
  play: async ({ canvasElement }) => openFirstTile(canvasElement),
}

/* The picture on screen, and the chrome it must stay clear of. */
function measureReview() {
  const box = (selector: string) => {
    const element = document.querySelector(selector)
    if (!element) throw new Error(`Expected ${selector}`)
    return element.getBoundingClientRect()
  }
  return {
    controls: box('[data-slot="media-lightbox-controls"]'),
    dock: box('[data-slot="media-lightbox-dock"]'),
    picture: box(
      '[data-slot="media-lightbox-slide"][data-active] [data-slot="media-lightbox-frame"]'
    ),
  }
}

/* The page is active and has stopped. Until then a press at the centre lands on the track
   behind it, and a busy browser can take longer than any fixed wait to get there. */
async function settlePage(index: number): Promise<void> {
  const deadline = performance.now() + 10_000
  for (;;) {
    const slide = document.querySelector(
      `[data-slot="media-lightbox-slide"][data-active][data-index="${index}"]`
    )
    if (slide && Math.abs(slide.getBoundingClientRect().left) < 1) return
    if (performance.now() > deadline) throw new Error(`Page ${index} did not come to rest`)
    await new Promise<void>(resolve => setTimeout(resolve, 50))
  }
}

async function checkReview(): Promise<void> {
  await settleOpen()
  for (const [index, page] of PORTRAITS.entries()) {
    await settlePage(index)
    const { controls, dock, picture } = measureReview()
    if (picture.height < 1) throw new Error(`${page.title} has no box`)
    if (picture.top < controls.bottom || picture.bottom > dock.top + 1) {
      throw new Error(
        `${page.title} runs from ${picture.top} to ${picture.bottom}, under the chrome (controls end at ${controls.bottom}, the dock starts at ${dock.top})`
      )
    }
    // Beside the controls, above the shortened slide: a press there still closes.
    const above = document.elementFromPoint(window.innerWidth / 2, controls.top + 4)
    if (!above?.matches('.a63-MediaLightbox-close-area')) {
      throw new Error(
        `${page.title}: a press above the picture lands on ${String(above?.className)}`
      )
    }
    document.body.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowRight' }))
    await settleOpen()
  }
  document.body.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Home' }))
  await settleOpen()
}

/**
 * A viewer where each picture gets a decision. With `actions` the picture sits
 * between the controls and the dock instead of under them, and the chrome stays
 * up while it is being looked at.
 */
export const ReviewWithActions: Story = {
  render: () => <ReviewDock />,
  play: checkReview,
}

export const ReviewWithActionsPhone: Story = {
  globals: { viewport: { value: 'a63-phone' } },
  render: () => <ReviewDock />,
  play: checkReview,
}

export const Composition: Story = {
  render: () => <ComposedGallery items={GALLERY} />,
}

/* GalleryOfThree in dark mode, so visual regression covers dark for this component,
   which has no Themes matrix. The global applies to <html>, so portals are dark too. */
export const Dark: Story = { ...GalleryOfThree, globals: { mode: 'dark' } }

/* Opens on mount; the checks wait out the backdrop's fade, which axe would
   otherwise see half-drawn over the page behind it. */
const settleOpen = async (): Promise<void> => {
  await new Promise<void>(resolve => setTimeout(resolve, 1000))
}

export const RenderPages: Story = {
  render: () => <OpenPages />,
  play: settleOpen,
}

/* The same pages at a phone width, where the chrome sits over the black stage. */
export const RenderPagesPhone: Story = {
  render: () => <OpenPages />,
  play: settleOpen,
}

export const ImageError: Story = {
  render: () => <OpenPages items={BROKEN_ITEMS} />,
  play: settleOpen,
}

/* The failed photo at a phone width, on the black stage. */
export const ImageErrorPhone: Story = {
  render: () => <OpenPages items={BROKEN_ITEMS} />,
  play: settleOpen,
}
