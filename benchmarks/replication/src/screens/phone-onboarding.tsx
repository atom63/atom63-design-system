import {
  Button,
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  Spot,
  type SpotProps,
} from '@atom63/ui-react'
import { AppView } from '@atom63/ui-react/layout'
import { useState } from 'react'

const steps: {
  body: string
  composition: SpotProps['composition']
  hues: SpotProps['hues']
  title: string
}[] = [
  {
    body: 'Snap a receipt and Tally files it under the right trip and category.',
    composition: 'orbit',
    hues: ['sky', 'amber', 'violet'],
    title: 'Every expense, in one place',
  },
  {
    body: 'Split a bill with friends and see who owes what at a glance.',
    composition: 'stack',
    hues: ['green', 'pink', 'blue'],
    title: 'Split without the maths',
  },
  {
    body: 'Set a budget for each trip and get a nudge before you go over.',
    composition: 'scatter',
    hues: ['orange', 'teal', 'indigo'],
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
              <Spot
                composition={step.composition}
                data-replication="illustration"
                hues={step.hues}
              />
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
