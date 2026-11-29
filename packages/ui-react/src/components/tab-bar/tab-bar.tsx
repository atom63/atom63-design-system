import { type TabBarTone, tabBarContract } from '@atom63/ui-foundation'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export interface TabBarItem {
  /** Marks the destination the screen shows (`aria-current="page"`). */
  current?: boolean
  href: string
  /** An icon element, such as a lucide icon; it is hidden from assistive technology. */
  icon: React.ReactNode
  label: string
}

export type TabBarLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  'data-slot': 'tab-bar-item'
}

export type TabBarProps = Omit<React.ComponentProps<'nav'>, 'children'> & {
  /** Four or five destinations. */
  items: readonly TabBarItem[]
  /** The navigation landmark's name. */
  label?: string
  /**
   * Renders a destination, for a router's own link component; a plain anchor by
   * default. It receives the anchor's props, `href`, `className` and
   * `children` included, and must spread them onto the element it renders.
   */
  renderLink?: (props: TabBarLinkProps) => React.ReactElement
  /** How the current destination is coloured: `neutral` (default) or `accent`. */
  tone?: TabBarTone
}

const anchor = ({ children, ...props }: TabBarLinkProps): React.ReactElement => (
  <a {...props}>{children}</a>
)

/*
 * The bottom navigation of a phone app: four or five destinations, each an
 * icon over a label. Pass it to AppView's tabBar slot, which docks it at the
 * bottom and gives it the safe-area inset; it never fixes itself, so it never
 * covers content. It is navigation between screens: for switching views inside
 * one screen use Tabs or SegmentedControl. The current destination carries
 * aria-current, not only a color.
 */
export function TabBar({
  className,
  items,
  label = 'Main',
  renderLink = anchor,
  tone = tabBarContract.defaultTone,
  ...props
}: TabBarProps): React.ReactElement {
  return (
    <nav
      aria-label={label}
      className={cn('a63-TabBar', className)}
      data-slot="tab-bar"
      data-tone={tone}
      {...props}
    >
      <ul className="a63-TabBar-list" data-slot="tab-bar-list">
        {items.map(item => (
          <li key={item.href}>
            {renderLink({
              'aria-current': item.current ? 'page' : undefined,
              children: (
                <>
                  <span aria-hidden className="a63-TabBar-icon" data-slot="tab-bar-icon">
                    {item.icon}
                  </span>
                  <span className="a63-TabBar-label" data-slot="tab-bar-label">
                    {item.label}
                  </span>
                </>
              ),
              className: 'a63-TabBar-item',
              'data-slot': 'tab-bar-item',
              href: item.href,
            })}
          </li>
        ))}
      </ul>
    </nav>
  )
}
