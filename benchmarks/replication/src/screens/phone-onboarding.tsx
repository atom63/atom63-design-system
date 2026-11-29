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

const steps = [
  {
    body: 'Snap a receipt and Tally files it under the right trip and category.',
    hues: ['bg-category-sky', 'bg-category-amber', 'bg-category-violet'],
    title: 'Every expense, in one place',
  },
  {
    body: 'Split a bill with friends and see who owes what at a glance.',
    hues: ['bg-category-green', 'bg-category-pink', 'bg-category-blue'],
    title: 'Split without the maths',
  },
  {
    body: 'Set a budget for each trip and get a nudge before you go over.',
    hues: ['bg-category-orange', 'bg-category-teal', 'bg-category-indigo'],
    title: 'Stay on budget',
  },
]

/* gap: no illustration or spot-art primitive for empty and first-run screens; the shapes are composed from category utilities. */
function Illustration({ hues }: { hues: string[] }) {
  const [a, b, c] = hues
  return (
    <div
      aria-hidden
      className="bg-muted relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-3xl"
      data-replication="illustration"
    >
      <div className={`${a} absolute -start-8 -top-8 size-40 rounded-full opacity-80`} />
      <div className={`${b} size-32 rotate-12 rounded-3xl`} />
      <div className={`${c} absolute -end-6 bottom-10 size-24 rounded-full opacity-90`} />
    </div>
  )
}

export function PhoneOnboarding() {
  const [api, setApi] = useState<CarouselApi>()
  return (
    <AppView
      bottomBar={
        /* gap: AppView bottomBar does not stretch its content (see phone-chat); the wrapper sets w-full. */
        <div className="flex w-full flex-col gap-2 pt-2 pb-[max(env(safe-area-inset-bottom),1rem)]">
          <Button
            className="w-full"
            onClick={() => api?.scrollNext()}
            size="lg"
            type="button"
            variant="primary"
          >
            Continue
          </Button>
          <Button className="w-full" size="lg" type="button" variant="ghost">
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
      <Carousel className="flex flex-col gap-6 px-6 pt-2 pb-4" setApi={setApi}>
        <CarouselContent>
          {steps.map(step => (
            <CarouselItem className="flex flex-col items-center gap-6" key={step.title}>
              <Illustration hues={step.hues} />
              <div className="flex flex-col gap-2 text-center">
                <h2 className="text-title-1-strong">{step.title}</h2>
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
