import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from './avatar'

describe('Avatar', () => {
  it('renders the root with the avatar slot + class + default size', () => {
    const { container } = render(<Avatar />)
    const el = container.querySelector('.a63-Avatar')
    expect(el).not.toBeNull()
    expect(el).toHaveAttribute('data-slot', 'avatar')
    expect(el).toHaveAttribute('data-size', 'md')
  })

  it('forwards the size prop to data-size', () => {
    const { container } = render(<Avatar size="lg" />)
    expect(container.querySelector('.a63-Avatar')).toHaveAttribute('data-size', 'lg')
  })

  it('accepts the deprecated size name default as md', () => {
    const { container } = render(<Avatar size="default" />)
    expect(container.querySelector('.a63-Avatar')).toHaveAttribute('data-size', 'md')
  })

  it('renders a fallback (image src is unresolved in jsdom)', () => {
    const { container } = render(
      <Avatar>
        <AvatarImage src="/nope.png" alt="test" />
        <AvatarFallback>AB</AvatarFallback>
      </Avatar>
    )
    const fallback = container.querySelector('.a63-Avatar-fallback')
    expect(fallback).not.toBeNull()
    expect(fallback).toHaveAttribute('data-slot', 'avatar-fallback')
    expect(fallback).toHaveTextContent('AB')
  })

  it('marks a hue on the root and leaves it off by default', () => {
    const { container } = render(
      <>
        <Avatar hue="blue" shape="square">
          <AvatarFallback>LG</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>AB</AvatarFallback>
        </Avatar>
      </>
    )
    const [hued, plain] = container.querySelectorAll('.a63-Avatar')
    expect(hued).toHaveAttribute('data-hue', 'blue')
    expect(plain).not.toHaveAttribute('data-hue')
  })

  it('renders a status badge slot', () => {
    const { container } = render(
      <Avatar>
        <AvatarBadge />
      </Avatar>
    )
    expect(container.querySelector('.a63-Avatar-badge')).toHaveAttribute(
      'data-slot',
      'avatar-badge'
    )
  })

  it('renders a group with a count', () => {
    const { container } = render(
      <AvatarGroup>
        <Avatar />
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    )
    expect(container.querySelector('.a63-Avatar-group')).toHaveAttribute(
      'data-slot',
      'avatar-group'
    )
    const count = container.querySelector('.a63-Avatar-group-count')
    expect(count).toHaveAttribute('data-slot', 'avatar-group-count')
    expect(count).toHaveTextContent('+3')
  })

  it('defaults to a circle with no ring, and takes square and ring', () => {
    const { container, rerender } = render(<Avatar />)
    const el = () => container.querySelector('[data-slot="avatar"]')
    expect(el()).toHaveAttribute('data-shape', 'circle')
    expect(el()).not.toHaveAttribute('data-ring')
    rerender(<Avatar ring shape="square" />)
    expect(el()).toHaveAttribute('data-shape', 'square')
    expect(el()).toHaveAttribute('data-ring')
  })

  it('marks the ring: true and unseen alike, and seen apart', () => {
    const ring = (value: boolean | 'unseen' | 'seen') =>
      render(<Avatar ring={value} />)
        .container.querySelector('[data-slot="avatar"]')
        ?.getAttribute('data-ring')
    expect(ring(true)).toBe('unseen')
    expect(ring('unseen')).toBe('unseen')
    expect(ring('seen')).toBe('seen')
    expect(ring(false)).toBeNull()
  })

  it('names a status badge and spells out the group count for assistive technology', () => {
    const { container } = render(
      <AvatarGroup>
        <Avatar>
          <AvatarBadge label="Online" />
        </Avatar>
        <AvatarGroupCount label="5 more people">+5</AvatarGroupCount>
      </AvatarGroup>
    )
    const badge = container.querySelector('[data-slot="avatar-badge"]')
    expect(badge).toHaveTextContent('Online')
    const count = container.querySelector('[data-slot="avatar-group-count"]')
    expect(count?.querySelector('[aria-hidden]')).toHaveTextContent('+5')
    expect(count?.querySelector('.a63-Avatar-sr-only')).toHaveTextContent('5 more people')
  })
})
