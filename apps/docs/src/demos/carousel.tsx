import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@atom63/ui-react'

const PHOTOS = [
  {
    name: 'The ridge at first light',
    ridges: 'fill-category-indigo',
    sky: 'fill-category-indigo-subtle',
    sun: { x: 356, y: 84 },
  },
  {
    name: 'The meadow above the lake',
    ridges: 'fill-category-teal',
    sky: 'fill-category-teal-subtle',
    sun: { x: 236, y: 62 },
  },
  {
    name: 'The red cliffs in the evening',
    ridges: 'fill-category-rose',
    sky: 'fill-category-rose-subtle',
    sun: { x: 112, y: 104 },
  },
]

function Photo({ name, ridges, sky, sun }: (typeof PHOTOS)[number]) {
  return (
    <svg aria-label={name} className="w-full rounded-xl" role="img" viewBox="0 0 480 270">
      <rect className={sky} height="270" width="480" />
      <circle className="fill-category-amber" cx={sun.x} cy={sun.y} r="24" />
      <g className={ridges}>
        <path d="M0 170 92 94l54 42 108-104 82 94 46-30 98 78v96H0z" opacity="0.25" />
        <path d="M0 214 112 132l70 54 78-46 98 64 122-54v120H0z" opacity="0.45" />
        <path d="M0 252c94-46 162-46 252-18s158 10 228-22v58H0z" opacity="0.8" />
      </g>
    </svg>
  )
}

export default function CarouselDemo() {
  return (
    <Carousel aria-label="Photos from the trail" className="w-full max-w-md">
      <CarouselContent>
        {PHOTOS.map(photo => (
          <CarouselItem key={photo.name}>
            <Photo {...photo} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  )
}
