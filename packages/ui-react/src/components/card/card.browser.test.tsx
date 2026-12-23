// The footer band's spacing, measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'

import { Card, CardContent, CardFooter } from './card'

const paddings = ['none', 'sm', 'md', 'lg'] as const
const contentPaddings = ['none', 'xs', 'sm', 'md', 'lg'] as const

function measure(ui: React.ReactElement) {
  const { getByTestId } = render(<div style={{ width: 320 }}>{ui}</div>)
  const card = getByTestId('card')
  const body = getByTestId('body').getBoundingClientRect()
  const band = getByTestId('band').getBoundingClientRect()
  return {
    side: body.left - card.getBoundingClientRect().left - card.clientLeft,
    above: band.top - body.bottom,
  }
}

const body = <div data-testid="body" style={{ height: 20 }} />

describe('CardFooter band', () => {
  it.each(paddings.flatMap(card => contentPaddings.map(content => [card, content] as const)))(
    'leaves the same space above it as at the sides (card %s, content %s)',
    (card, content) => {
      const { side, above } = measure(
        <Card data-testid="card" padding={card}>
          <CardContent padding={content}>{body}</CardContent>
          <CardFooter data-testid="band">actions</CardFooter>
        </Card>
      )
      expect(above).toBeCloseTo(side, 1)
    }
  )

  it('does so inside a form', () => {
    const { side, above } = measure(
      <Card data-testid="card">
        <form>
          <CardContent>{body}</CardContent>
          <CardFooter data-testid="band">actions</CardFooter>
        </form>
      </Card>
    )
    expect(side).toBe(16)
    expect(above).toBe(16)
  })

  it('stays at the foot of a stretched card', () => {
    const { getByTestId } = render(
      <Card data-testid="card" style={{ height: 400 }}>
        <CardContent>{body}</CardContent>
        <CardFooter data-testid="band">actions</CardFooter>
      </Card>
    )
    const card = getByTestId('card')
    const inner = card.getBoundingClientRect().top + card.clientTop + card.clientHeight
    expect(getByTestId('band').getBoundingClientRect().bottom).toBeCloseTo(inner, 1)
  })
})
