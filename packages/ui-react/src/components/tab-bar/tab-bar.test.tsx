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
})
