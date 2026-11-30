import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemGroupDescription,
  ItemGroupLabel,
  ItemHeader,
  ItemMedia,
  ItemMeta,
  ItemSeparator,
  ItemTitle,
} from './item'

describe('Item', () => {
  it('renders the container with slot + default variant/size', () => {
    const { container } = render(<Item>row</Item>)
    const el = container.querySelector('.a63-Item')
    expect(el).not.toBeNull()
    expect(el?.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'item')
    expect(el).toHaveAttribute('data-variant', 'default')
    expect(el).toHaveAttribute('data-size', 'md')
  })

  it('defaults the selection tone to neutral and forwards tone="accent"', () => {
    const { container } = render(
      <>
        <Item data-selected="">neutral</Item>
        <Item data-selected="" tone="accent">
          accent
        </Item>
      </>
    )
    const [neutral, accent] = container.querySelectorAll('.a63-Item')
    expect(neutral).toHaveAttribute('data-tone', 'neutral')
    expect(accent).toHaveAttribute('data-tone', 'accent')
  })

  it('forwards variant + size', () => {
    const { container } = render(
      <Item variant="outline" size="sm">
        row
      </Item>
    )
    const el = container.querySelector('.a63-Item')
    expect(el).toHaveAttribute('data-variant', 'outline')
    expect(el).toHaveAttribute('data-size', 'sm')
  })

  it('accepts the deprecated size name default as md', () => {
    const { container } = render(<Item size="default">row</Item>)
    expect(container.querySelector('.a63-Item')).toHaveAttribute('data-size', 'md')
  })

  it('render prop swaps the container to an anchor', () => {
    const { container } = render(<Item render={<a href="/x">link row</a>} />)
    const el = container.querySelector('.a63-Item')
    expect(el?.tagName).toBe('A')
    expect(el).toHaveAttribute('href', '/x')
    expect(el).toHaveAttribute('data-slot', 'item')
  })

  it('composes media/content/title/description/actions', () => {
    const { container } = render(
      <Item>
        <ItemMedia variant="icon">*</ItemMedia>
        <ItemContent>
          <ItemTitle>Title</ItemTitle>
          <ItemDescription>Desc</ItemDescription>
        </ItemContent>
        <ItemActions>
          <button type="button">Go</button>
        </ItemActions>
      </Item>
    )
    expect(container.querySelector('.a63-ItemMedia')).toHaveAttribute('data-variant', 'icon')
    expect(container.querySelector('.a63-ItemContent')).toHaveAttribute('data-slot', 'item-content')
    expect(container.querySelector('.a63-ItemTitle')).toHaveTextContent('Title')
    const desc = container.querySelector('.a63-ItemDescription')
    expect(desc?.tagName).toBe('P')
    expect(container.querySelector('.a63-ItemActions')).toHaveAttribute('data-slot', 'item-actions')
  })

  it('renders group/header/footer/separator slots', () => {
    const { container } = render(
      <ItemGroup>
        <Item>
          <ItemHeader>h</ItemHeader>
          <ItemFooter>f</ItemFooter>
        </Item>
        <ItemSeparator />
      </ItemGroup>
    )
    expect(container.querySelector('.a63-ItemGroup')).toHaveAttribute('data-slot', 'item-group')
    expect(container.querySelector('.a63-ItemHeader')).toHaveAttribute('data-slot', 'item-header')
    expect(container.querySelector('.a63-ItemFooter')).toHaveAttribute('data-slot', 'item-footer')
    expect(container.querySelector('.a63-ItemSeparator')).toHaveAttribute(
      'data-slot',
      'item-separator'
    )
  })

  it('marks the group variant, default unless inset', () => {
    const { container, rerender } = render(<ItemGroup />)
    const group = () => container.querySelector('[data-slot="item-group"]')
    expect(group()).toHaveAttribute('data-variant', 'default')
    rerender(<ItemGroup variant="inset" />)
    expect(group()).toHaveAttribute('data-variant', 'inset')
  })

  it('marks the group surface, card unless muted', () => {
    const { container, rerender } = render(<ItemGroup variant="inset" />)
    const group = () => container.querySelector('[data-slot="item-group"]')
    expect(group()).toHaveAttribute('data-surface', 'card')
    rerender(<ItemGroup surface="muted" variant="inset" />)
    expect(group()).toHaveAttribute('data-surface', 'muted')
  })

  it('gives a group list semantics: static rows are list items, link rows are wrapped', () => {
    const { container } = render(
      <ItemGroup>
        <Item>
          <ItemContent>Static</ItemContent>
        </Item>
        <ItemSeparator />
        <Item render={<a href="#x">Link</a>} />
      </ItemGroup>
    )
    const group = container.querySelector('[data-slot="item-group"]')
    expect(group).toHaveAttribute('role', 'list')
    const [first, second] = [...(group?.querySelectorAll(':scope > [role="listitem"]') ?? [])]
    expect(first).toHaveClass('a63-Item')
    expect(second).toHaveAttribute('data-slot', 'item-entry')
    expect(second?.querySelector('a')).not.toHaveAttribute('role')
    expect(container.querySelector('[data-slot="item-separator"]')).toHaveAttribute(
      'aria-hidden',
      'true'
    )
  })

  it('adds no list role to an Item outside a group', () => {
    const { container } = render(<Item>Row</Item>)
    expect(container.querySelector('.a63-Item')).not.toHaveAttribute('role')
  })

  it('marks an image media with its aspect, square by default', () => {
    const { container } = render(
      <>
        <ItemMedia variant="image" />
        <ItemMedia aspect="portrait" variant="image" />
        <ItemMedia aspect="portrait" />
      </>
    )
    const [square, portrait, icon] = container.querySelectorAll('[data-slot="item-media"]')
    expect(square).toHaveAttribute('data-aspect', 'square')
    expect(portrait).toHaveAttribute('data-aspect', 'portrait')
    expect(icon).not.toHaveAttribute('data-aspect')
  })

  it('renders a title as the row link while the row stays one list item', () => {
    const { container, getByRole } = render(
      <ItemGroup>
        <Item>
          <ItemContent>
            <ItemTitle render={<a href="#p">Project</a>} />
          </ItemContent>
          <ItemFooter>
            <button type="button">Move</button>
          </ItemFooter>
        </Item>
      </ItemGroup>
    )
    const link = getByRole('link', { name: 'Project' })
    expect(link).toHaveClass('a63-ItemTitle')
    expect(link).toHaveAttribute('data-slot', 'item-title')
    expect(container.querySelectorAll('[role="listitem"]')).toHaveLength(1)
    expect(link.contains(getByRole('button', { name: 'Move' }))).toBe(false)
  })
  it('marks an unread row and lays ItemMeta on the title line', () => {
    const { container } = render(
      <Item unread>
        <ItemContent>
          <ItemTitle>Maya Chen</ItemTitle>
          <ItemMeta>9:41</ItemMeta>
        </ItemContent>
      </Item>
    )
    expect(container.querySelector('[data-slot="item"]')).toHaveAttribute('data-unread', '')
    expect(container.querySelector('[data-slot="item-meta"]')).toHaveTextContent('9:41')
    const { container: read } = render(<Item />)
    expect(read.querySelector('[data-slot="item"]')).not.toHaveAttribute('data-unread')
  })
  it('draws a hued icon tile and the inset group caption and note', () => {
    const { container, getByRole } = render(
      <section aria-labelledby="caption">
        {/* eslint-disable-next-line jsx-a11y/heading-has-content -- ItemGroupLabel passes its children into the h2 */}
        <ItemGroupLabel id="caption" render={<h2 />}>
          General
        </ItemGroupLabel>
        <ItemGroup variant="inset">
          <Item>
            <ItemMedia hue="green" variant="icon" />
            <ItemMedia hue="green" />
          </Item>
        </ItemGroup>
        <ItemGroupDescription>Applies to every device.</ItemGroupDescription>
      </section>
    )
    expect(getByRole('heading', { level: 2, name: 'General' })).toHaveAttribute(
      'data-slot',
      'item-group-label'
    )
    const [tile, plain] = container.querySelectorAll('[data-slot="item-media"]')
    expect(tile).toHaveAttribute('data-hue', 'green')
    // A hue only draws a tile on an icon media.
    expect(plain).not.toHaveAttribute('data-hue')
    expect(container.querySelector('[data-slot="item-group-description"]')).toHaveTextContent(
      'Applies to every device.'
    )
  })
})
