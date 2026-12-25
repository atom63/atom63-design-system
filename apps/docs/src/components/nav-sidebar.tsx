import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarNavGroup,
  SidebarNavLinkItem,
  ScrollArea,
  useSidebar,
} from '@atom63/ui-react'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef, type ReactNode } from 'react'
import {
  DOC_AREA_IDS,
  DOC_AREA_LABELS,
  DOC_AREAS,
  type DocAreaId,
  type NavSection,
} from '../lib/doc-pages'
import { pathForDoc } from '../lib/doc-routing'
import { clsx } from 'clsx'

type NavSidebarProps = {
  activeArea?: DocAreaId
  activeSection?: string
  /** Only the links between areas, for a phone on a page without a sidebar. */
  areaNavOnly?: boolean
}

export function NavSidebar({ activeArea, activeSection, areaNavOnly = false }: NavSidebarProps) {
  const docArea = activeArea && !areaNavOnly ? DOC_AREAS[activeArea] : undefined

  return (
    <Sidebar
      className="docs-sidebar top-(--header-height) h-[calc(100svh-var(--header-height))]"
      collapsible="offcanvas"
      role="none"
      variant="sidebar"
    >
      <MobileAreaNav activeArea={activeArea} />

      {docArea ? (
        <SidebarContent className="docs-sidebar-content">
          <ScrollArea
            className="min-h-0 flex-1"
            scrollFade
            showScrollbarOnHover
            viewportClassName="docs-sidebar-scroll-viewport pt-2"
          >
            <nav aria-label={`${docArea.label} pages`}>
              {docArea.sections.map(section => (
                <SidebarNavSection
                  activeSection={activeSection}
                  key={section.title}
                  section={section}
                />
              ))}
            </nav>
          </ScrollArea>
        </SidebarContent>
      ) : null}
    </Sidebar>
  )
}

function SidebarNavSection({
  activeSection,
  section,
}: {
  activeSection?: string
  section: NavSection
}) {
  return (
    <SidebarNavGroup label={section.title}>
      {section.items.map(item => (
        <SidebarNavLink
          area={item.area}
          isActive={activeSection === item.slug}
          key={item.slug}
          slug={item.slug}
        >
          {item.label}
        </SidebarNavLink>
      ))}
    </SidebarNavGroup>
  )
}

function MobileAreaNav({ activeArea }: { activeArea?: DocAreaId }) {
  const { isMobile } = useSidebar()

  if (!isMobile) return null

  return (
    <SidebarHeader className="p-2">
      <nav aria-label="Documentation sections" className="flex flex-col gap-1">
        {DOC_AREA_IDS.map(areaId => (
          <DomainNavLink isActive={activeArea === areaId} key={areaId} to={pathForDoc(areaId)}>
            {DOC_AREA_LABELS[areaId]}
          </DomainNavLink>
        ))}
      </nav>
    </SidebarHeader>
  )
}

function DomainNavLink({
  children,
  isActive,
  to,
}: {
  children: ReactNode
  isActive: boolean
  to: string
}) {
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <Link
      aria-current={isActive ? 'page' : undefined}
      className={clsx(
        'flex h-11 items-center rounded-md px-2 text-base font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar focus-visible:outline-none',
        isActive
          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
          : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground'
      )}
      onClick={() => isMobile && setOpenMobile(false)}
      to={to}
    >
      {children}
    </Link>
  )
}

function SidebarNavLink({
  area,
  children,
  isActive,
  slug,
}: {
  area: DocAreaId
  children: ReactNode
  isActive: boolean
  slug: string
}) {
  const { isMobile, setOpenMobile } = useSidebar()
  const touchTargetClassName = isMobile ? 'h-11' : undefined
  const linkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!isActive || !linkRef.current) {
      return
    }

    const frame = window.requestAnimationFrame(() => {
      const link = linkRef.current
      const scrollRoot =
        link?.closest<HTMLElement>('[data-slot="scroll-area-viewport"]') ??
        link?.closest<HTMLElement>('[data-slot="sidebar-content"]')
      if (!link || !scrollRoot) {
        return
      }

      const linkRect = link.getBoundingClientRect()
      const rootRect = scrollRoot.getBoundingClientRect()
      if (linkRect.top < rootRect.top || linkRect.bottom > rootRect.bottom) {
        scrollRoot.scrollTop +=
          linkRect.top - rootRect.top - (scrollRoot.clientHeight - linkRect.height) / 2
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [isActive])

  const closeMobileSidebar = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  return (
    <SidebarNavLinkItem isActive={isActive}>
      <Link
        activeOptions={{ exact: true }}
        aria-current={isActive ? 'page' : undefined}
        className={touchTargetClassName}
        onClick={closeMobileSidebar}
        ref={linkRef}
        to={pathForDoc(area, slug)}
      >
        {children}
      </Link>
    </SidebarNavLinkItem>
  )
}
