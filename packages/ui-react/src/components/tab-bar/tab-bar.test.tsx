import { tabBarContract } from '@atom63/ui-foundation'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { TabBar, type TabBarItem } from './tab-bar'

const items: TabBarItem[] = [
  { href: '#home', icon: <svg />, label: 'Home' },
  { current: true, href: '#search', icon: <svg />, label: 'Search' },
  { href: '#settings', icon: <svg />, label: 'Settings' },
]

describe('TabBar', () => {
  it('is a named navigation landmark with a list of links', () => {
    render(<TabBar items={items} />)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(nav).toHaveAttribute('data-tone', tabBarContract.defaultTone)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home')
  })

  it('marks only the current destination and hides icons', () => {
    const { container } = render(<TabBar items={items} label="Tabs" tone="accent" />)
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
    expect(container.querySelector('[data-slot="tab-bar-icon"]')).toHaveAttribute('aria-hidden')
    expect(screen.getByRole('navigation', { name: 'Tabs' })).toHaveAttribute('data-tone', 'accent')
  })

  it('renders destinations through renderLink', () => {
    render(
      <TabBar
        items={items}
        renderLink={({ children, href, ...props }) => (
          <a data-router="" href={`/app${href}`} {...props}>
            {children}
          </a>
        )}
      />
    )
    const link = screen.getByRole('link', { name: 'Settings' })
    expect(link).toHaveAttribute('href', '/app#settings')
    expect(link).toHaveAttribute('data-slot', 'tab-bar-item')
  })

  it('draws a count or a dot and reads it after the label', () => {
    const { container } = render(
      <TabBar
        items={[
          { badge: 8, href: '#board', icon: <svg />, label: 'Board' },
          { badge: 120, href: '#inbox', icon: <svg />, label: 'Inbox' },
          { badge: true, href: '#activity', icon: <svg />, label: 'Activity' },
          { badge: 3, badgeLabel: '3 unread', href: '#chat', icon: <svg />, label: 'Chat' },
          { badge: 0, href: '#me', icon: <svg />, label: 'Me' },
        ]}
      />
    )
    const badges = container.querySelectorAll('[data-slot="tab-bar-badge"]')
    expect([...badges].map(badge => badge.textContent)).toEqual(['8', '99+', '', '3'])
    expect(badges[2]).toHaveAttribute('data-kind', 'dot')
    expect(badges[0]).toHaveAttribute('data-kind', 'count')
    expect(screen.getByRole('link', { name: 'Board, 8' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Inbox, 120' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Activity, New' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Chat, 3 unread' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Me' })).toBeInTheDocument()
  })
})
