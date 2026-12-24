import {
  ArtPlate,
  Badge,
  Button,
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  LayeredScene,
  LayeredSceneContent,
  LayeredScenePlate,
  LayeredSceneStage,
  Marquee,
  MediaTile,
  ProgressiveBlur,
  Spot,
  TextTicker,
} from '@atom63/ui-react'
import { Image, Video, VideoModal } from '@atom63/ui-react/media'
import { Sun } from 'lucide-react'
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
      <MediaTile description="Seed 14" label="Dusk" media={<img alt="" src={PICTURE} />} />
      <MediaTile defaultPressed label="Selected" media={<img alt="" src={PICTURE_MUTED} />} />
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

function SceneSpecimen() {
  return (
    <LayeredScene>
      <LayeredScenePlate alt="" priority size="card" src={PICTURE} />
      <LayeredSceneContent>
        <p className="m-0 text-lg font-semibold">Render in the browser</p>
        <Button size="sm">Start free</Button>
      </LayeredSceneContent>
      <LayeredSceneStage>
        <div className="h-24 rounded-lg bg-card" />
      </LayeredSceneStage>
    </LayeredScene>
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
      { covers: ['media-tile'], label: 'Media tile', Specimen: TileSpecimen },
      { covers: ['carousel'], label: 'Carousel', Specimen: CarouselSpecimen },
    ],
  },
  {
    id: 'artwork',
    title: 'Artwork and moving text',
    specimens: [
      {
        covers: ['art-plate'],
        label: 'Art plate',
        Specimen: () => (
          <ArtPlate alt="" safeArea="start" size="card" src={PICTURE} tone="page" veil="strong">
            <p className="m-0">Text over a picture</p>
          </ArtPlate>
        ),
      },
      { covers: ['layered-scene'], label: 'Layered scene', Specimen: SceneSpecimen },
      {
        covers: ['spot'],
        label: 'Spot',
        Specimen: () => (
          <Spot aspect="wide">
            <Sun />
          </Spot>
        ),
      },
      { covers: ['progressive-blur'], label: 'Progressive blur', Specimen: BlurSpecimen },
      {
        covers: ['marquee', 'text-ticker'],
        label: 'Marquee, text ticker',
        Specimen: MovingTextSpecimen,
      },
    ],
  },
]

export default groups
