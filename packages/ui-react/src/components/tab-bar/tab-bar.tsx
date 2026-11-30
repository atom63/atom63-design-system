import { type TabBarTone, tabBarContract } from '@atom63/ui-foundation'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export interface TabBarItem {
  /**
   * A count or mark on the destination, such as unread items: a number or a
   * short string draws a count at the icon's top-end corner (numbers above 99
   * read `99+`), `true` draws a dot. `0`, `false` and an empty string draw
   * nothing, so a count can be passed straight through.
   */
  badge?: number | string | boolean
  /**
   * What assistive technology hears for the badge, after the label: "Inbox,
   * 8 unread". Defaults to the full number or the string, and to "New" for a
   * dot; pass it to say what the count means in the app's language.
   */
  badgeLabel?: string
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

/** The text a badge draws, or null when it draws nothing. */
function badgeText(badge: TabBarItem['badge']): string | null {
  if (badge === undefined || badge === false || badge === '' || badge === 0) return null
  if (badge === true) return ''
  if (typeof badge === 'number') return badge > 99 ? '99+' : String(badge)
  return badge
}

function TabBarBadge({ item }: { item: TabBarItem }): React.ReactNode {
  const text = badgeText(item.badge)
  if (text === null) return null
  return (
    <span
      aria-hidden
      className="a63-TabBar-badge"
      data-kind={text === '' ? 'dot' : 'count'}
      data-slot="tab-bar-badge"
    >
      {text}
    </span>
  )
}

function badgeAnnouncement(item: TabBarItem): string | null {
  const text = badgeText(item.badge)
  if (text === null) return null
  if (item.badgeLabel) return item.badgeLabel
  if (text === '') return 'New'
  return String(item.badge)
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
 * aria-current, not only a color. A badge (a count or a dot) sits at the
 * icon's top-end corner and is read after the label.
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
        {items.map(item => {
          const announcement = badgeAnnouncement(item)
          return (
            <li key={item.href}>
              {renderLink({
                'aria-current': item.current ? 'page' : undefined,
                children: (
                  <>
                    <span aria-hidden className="a63-TabBar-icon" data-slot="tab-bar-icon">
                      {item.icon}
                      <TabBarBadge item={item} />
                    </span>
                    <span className="a63-TabBar-label" data-slot="tab-bar-label">
                      {item.label}
                    </span>
                    {announcement === null ? null : (
                      <span className="a63-TabBar-sr-only">, {announcement}</span>
                    )}
                  </>
                ),
                className: 'a63-TabBar-item',
                'data-slot': 'tab-bar-item',
                href: item.href,
              })}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
