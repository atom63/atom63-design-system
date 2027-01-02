import {
  Badge,
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Marquee,
  MediaFrame,
  MediaTile,
  ProgressiveBlur,
  TextTicker,
} from '@atom63/ui-react'
import {
  Image,
  MediaLightboxZoomCursor,
  Video,
  VideoModal,
  VideoThumbnail,
} from '@atom63/ui-react/media'
import { PICTURE, PICTURE_MUTED, Stack, type ThemeSpecimenGroup } from './kit'

function ImageSpecimen() {
  return (
    <Stack>
      <Image alt="Hills at dusk" aspectRatio="16/9" forceNoLazy src={PICTURE} />
      <Image alt="A picture that failed" aspectRatio="16/9" forceNoLazy src="data:image/png," />
    </Stack>
  )
}

function TileSpecimen() {
  return (
    <div className="grid grid-cols-2 gap-item">
      <MediaTile
        corner={
          <Badge className="tabular-nums" size="sm" variant="overlay">
            0:14
          </Badge>
        }
        description="Seed 14"
        label="Dusk"
        media={<img alt="" src={PICTURE} />}
      />
      <MediaTile defaultPressed label="Selected" media={<img alt="" src={PICTURE_MUTED} />} />
      <MediaTile
        caption="hidden"
        defaultPressed
        indicator="check"
        label="Picture only"
        media={<img alt="" src={PICTURE} />}
      />
      <MediaTile
        defaultPressed
        description="Seed 21"
        label="Plain"
        media={<img alt="" src={PICTURE} />}
        variant="plain"
      />
    </div>
  )
}

function CarouselSpecimen() {
  return (
    <Carousel>
      <CarouselContent>
        {['One', 'Two', 'Three'].map(label => (
          <CarouselItem key={label}>
            <div className="flex h-28 items-center justify-center rounded-lg bg-muted">{label}</div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  )
}

function BlurSpecimen() {
  return (
    <div className="relative overflow-hidden rounded-lg">
      <img alt="" className="block w-full" src={PICTURE} />
      <ProgressiveBlur height="60%" position="bottom" />
    </div>
  )
}

function MovingTextSpecimen() {
  return (
    <Stack>
      <Marquee aria-label="Disciplines" paused>
        {['Tokens', 'Motion', 'Type', 'Colour'].map(label => (
          <Badge key={label} variant="outline">
            {label}
          </Badge>
        ))}
      </Marquee>
      <TextTicker autoPlay variant="marquee">
        A long track title that runs past the end of its container
      </TextTicker>
    </Stack>
  )
}

const groups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'pictures',
    title: 'Pictures and video',
    specimens: [
      { covers: ['image'], label: 'Image, loaded and failed', Specimen: ImageSpecimen },
      {
        covers: ['video'],
        label: 'Video',
        Specimen: () => <Video controls poster={PICTURE} sources={[]} />,
      },
      {
        covers: ['video-modal'],
        label: 'Video modal',
        Specimen: () => <VideoModal title="Product tour" videoSources={[]} />,
      },
      {
        covers: [],
        label: 'Video thumbnail',
        Specimen: () => (
          <div className="aspect-video overflow-hidden rounded-lg">
            <VideoThumbnail alt="Hills" playback="still" poster={PICTURE} src="/tour.mp4" />
          </div>
        ),
      },
      {
        covers: ['media-frame'],
        label: 'Media frame, a tall picture and one still loading',
        Specimen: () => (
          <Stack>
            <MediaFrame maxHeight={200} ratio={4 / 5}>
              <img alt="" className="size-full object-cover" src={PICTURE} />
            </MediaFrame>
            <MediaFrame maxHeight={80} ratio={16 / 9} />
          </Stack>
        ),
      },
      { covers: ['media-tile'], label: 'Media tile', Specimen: TileSpecimen },
      {
        covers: [],
        label: 'Zoom cursor',
        // The cursor is fixed to the window; the transform holds it to the row.
        Specimen: () => (
          <div className="relative h-24 [transform:translateZ(0)] overflow-clip rounded-lg bg-muted">
            <MediaLightboxZoomCursor active x={96} y={48} />
          </div>
        ),
      },
      {
        covers: ['carousel'],
        cuts: 'The next slides wait past the edge.',
        label: 'Carousel',
        Specimen: CarouselSpecimen,
      },
    ],
  },
  {
    id: 'artwork',
    title: 'Artwork and moving text',
    specimens: [
      { covers: ['progressive-blur'], label: 'Progressive blur', Specimen: BlurSpecimen },
      {
        covers: ['marquee', 'text-ticker'],
        cuts: 'Both move text past their edge.',
        label: 'Marquee, text ticker',
        Specimen: MovingTextSpecimen,
      },
    ],
  },
]

export default groups
