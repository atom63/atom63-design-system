// Who answers the arrow keys inside a carousel: a real caret and a real range thumb, which jsdom lacks.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'
import { userEvent } from 'vitest/browser'

import { Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext } from './carousel'

function renderCarousel(control: React.ReactNode) {
  let api: CarouselApi
  const view = render(
    <div style={{ width: 400 }}>
      <Carousel
        setApi={next => {
          api = next
        }}
      >
        <CarouselContent>
          <CarouselItem>{control}</CarouselItem>
          <CarouselItem>Two</CarouselItem>
          <CarouselItem>Three</CarouselItem>
        </CarouselContent>
        <CarouselNext />
      </Carousel>
    </div>
  )
  return { ...view, slide: () => api?.selectedScrollSnap() }
}

it('the arrow keys move the caret in a field on a slide, not the slides', async () => {
  const { getByRole, slide } = renderCarousel(<input aria-label="Name" defaultValue="abc" />)
  const field = getByRole('textbox') as HTMLInputElement
  field.focus()
  field.setSelectionRange(3, 3)
  await userEvent.keyboard('{ArrowLeft}')
  expect(field.selectionStart).toBe(2)
  await userEvent.keyboard('{ArrowRight}')
  expect(field.selectionStart).toBe(3)
  expect(slide()).toBe(0)
})

it('the arrow keys move a slider on a slide, not the slides', async () => {
  const { getByRole, slide } = renderCarousel(
    <input aria-label="Size" defaultValue="5" max="10" type="range" />
  )
  const slider = getByRole('slider') as HTMLInputElement
  slider.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(slider.value).toBe('6')
  expect(slide()).toBe(0)
})

it('the arrow keys still change the slide from its buttons', async () => {
  const { getByRole, slide } = renderCarousel('One')
  const next = getByRole('button', { name: /next/i })
  await expect.poll(() => next).toBeEnabled()
  next.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(slide()).toBe(1)
})
