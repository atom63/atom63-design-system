import {
  Button,
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselDots,
  CarouselItem,
} from '@atom63/ui-react'
import { AppView } from '@atom63/ui-react/layout'
import { useState } from 'react'

const steps: {
  body: string
  shapes: string[]
  title: string
}[] = [
  {
    body: 'Snap a receipt and Tally files it under the right trip and category.',
    shapes: [
      'top-6 left-6 size-32 rounded-full bg-category-sky',
      'top-20 left-20 size-28 rotate-12 rounded-3xl bg-category-amber',
      'right-6 bottom-8 size-20 rounded-full bg-category-violet',
    ],
    title: 'Every expense, in one place',
  },
  {
    body: 'Split a bill with friends and see who owes what at a glance.',
    shapes: [
      'top-12 left-8 h-24 w-36 -rotate-12 rounded-2xl bg-category-green',
      'top-28 left-20 h-24 w-36 rotate-6 rounded-2xl bg-category-pink',
      'top-6 right-6 size-16 rounded-full bg-category-blue',
    ],
    title: 'Split without the maths',
  },
  {
    body: 'Set a budget for each trip and get a nudge before you go over.',
    shapes: [
      'inset-x-0 bottom-0 h-20 bg-category-teal',
      'top-10 left-8 size-24 rotate-12 rounded-3xl bg-category-orange',
      'top-20 right-8 size-20 rounded-full bg-category-indigo',
    ],
    title: 'Stay on budget',
  },
]

export function PhoneOnboarding() {
  const [api, setApi] = useState<CarouselApi>()
  return (
    <AppView
      barDividers="hidden"
      bottomBar={
        <div className="flex flex-col gap-2 pt-2 pb-[max(env(safe-area-inset-bottom),1rem)]">
          <Button
            className="w-full"
            onClick={() => api?.scrollNext()}
            size="lg"
            type="button"
            variant="primary"
          >
            Continue
          </Button>
          <Button className="w-full" size="lg" tone="muted" type="button" variant="ghost">
            I already have an account
          </Button>
        </div>
      }
      layout="phone"
      topBar={
        <>
          <h1 className="text-body font-semibold">Tally</h1>
          <Button className="ms-auto" tone="muted" type="button" variant="ghost">
            Skip
          </Button>
        </>
      }
    >
      <Carousel className="flex min-h-full flex-col justify-center gap-6 px-6 py-4" setApi={setApi}>
        <CarouselContent>
          {steps.map(step => (
            <CarouselItem className="flex flex-col items-center gap-6" key={step.title}>
              <div
                aria-hidden="true"
                className="bg-muted relative size-64 overflow-hidden rounded-3xl"
                data-replication="illustration"
              >
                {step.shapes.map(shape => (
                  <span className={`absolute ${shape}`} key={shape} />
                ))}
              </div>
              <div className="flex flex-col gap-3 text-center">
                <h2 className="text-title-1-strong text-balance">{step.title}</h2>
                <p className="text-muted-foreground text-body">{step.body}</p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselDots shape="pill" />
      </Carousel>
    </AppView>
  )
}
