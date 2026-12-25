// What an inset group paints around a selected row, measured in Chromium: jsdom has no cascade.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'
import { expect, it } from 'vitest'

import { UIProvider } from '../../.'
import { Item, ItemContent, ItemGroup, ItemTitle } from './index'

const row = (name: string, props: { 'data-selected'?: '' } = {}, link = false) => (
  <Item
    data-testid={name}
    render={link ? <a aria-label={name} href={`#${name}`} /> : undefined}
    {...props}
  >
    <ItemContent>
      <ItemTitle>{name}</ItemTitle>
    </ItemContent>
  </Item>
)

it.each([false, true])(
  'draws the edge over the rows and no hairline beside a selected row (links: %s)',
  link => {
    const { getByRole, getByTestId } = render(
      <UIProvider mode="light">
        <ItemGroup variant="inset">
          {row('one', {}, link)}
          {row('two', { 'data-selected': '' }, link)}
          {row('three', {}, link)}
          {row('four', {}, link)}
        </ItemGroup>
      </UIProvider>
    )
    const group = getByRole('list')
    expect(getComputedStyle(group).boxShadow).toBe('none')
    expect(getComputedStyle(group, '::after').boxShadow).toContain('inset')
    expect(getComputedStyle(group, '::after').pointerEvents).toBe('none')
    const hairline = (name: string) => getComputedStyle(getByTestId(name), '::before').display
    expect(hairline('two')).toBe('none')
    expect(hairline('three')).toBe('none')
    expect(hairline('four')).not.toBe('none')
  }
)
