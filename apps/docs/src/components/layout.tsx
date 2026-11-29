import { AppLogo } from '@atom63/brand'
import { Button, ScrollArea, SidebarInset, SidebarProvider, useSidebar } from '@atom63/ui-react'
import { Container } from '@atom63/ui-react/layout'
import { Link } from '@tanstack/react-router'
import { Moon, Sun } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  DOC_NAV_DOMAIN_IDS,
  DOC_NAV_DOMAINS,
  type DocAreaId,
  navDomainForArea,
} from '../lib/doc-pages'
import { pathForDoc } from '../lib/doc-routing'
import { site } from '../lib/site-meta'
import { useDocScrollRestoration } from '../lib/use-doc-scroll-restoration'
import { useTheme } from '../theme'
import { DesignSystemAppearanceMenu } from './appearance/design-system-appearance-menu'
import { DocsSearch } from './docs-search'
import { NavSidebar } from './nav-sidebar'

/** Pages that get their own header link, beside the documentation sections. */
const HEADER_PAGES: ReadonlyArray<{ area: DocAreaId; label: string; slug: string }> = [
  { area: 'patterns', label: 'Templates', slug: 'pattern-templates' },
  { area: 'themes', label: 'Themes', slug: 'theme-builder' },
]

type LayoutProps = {
  activeArea: DocAreaId
  children: ReactNode
  activeSection?: string
  /** Leave out the docs navigation, for a full-width page such as the landing page. */
  hideSidebar?: boolean
  sidebar?: ReactNode
}

export function Layout({
  activeArea,
  children,
  activeSection,
  hideSidebar = false,
  sidebar,
}: LayoutProps) {
  const { theme, toggle } = useTheme()
  const activeDomain = navDomainForArea(activeArea)
  const activeHeaderPage = HEADER_PAGES.find(page => page.slug === activeSection)?.slug
  const scrollKey = pathForDoc(activeArea, activeSection)

  useDocScrollRestoration(scrollKey)

  return (
    <div className="docs-shell h-dvh overflow-hidden bg-background text-foreground [--header-height:calc(--spacing(14))]">
      <SidebarProvider className="flex h-full overflow-hidden" defaultOpen>
        <a
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
          href="#design-system-main"
        >
          Skip to content
        </a>
        <Container className="docs-frame h-full flex-1 gap-0" maxWidth="fluid" padding="none">
          <header className="docs-header h-(--header-height) shrink-0">
            <Container
              className="docs-header-frame h-full flex-row items-center gap-0 px-4 md:px-2"
              maxWidth="wider"
              padding="none"
            >
              <Link
                aria-label="Atom63 design system home"
                className="group flex size-11 shrink-0 items-center justify-center rounded-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none lg:size-9"
                to="/"
              >
                <AppLogo
                  className="text-foreground transition-opacity duration-150 group-hover:opacity-80 motion-reduce:transition-none"
                  height={24}
                  variant="symbol"
                />
              </Link>

              <nav
                aria-label="Documentation sections"
                className="ml-1 hidden scrollbar-none items-center gap-1 overflow-x-auto md:flex"
              >
                {DOC_NAV_DOMAIN_IDS.map(domainId => {
                  const domain = DOC_NAV_DOMAINS[domainId]
                  const isActive = activeDomain === domainId && !activeHeaderPage

                  return (
                    <HeaderNavLink
                      isActive={isActive}
                      key={domainId}
                      to={pathForDoc(domain.defaultArea)}
                    >
                      {domain.label}
                    </HeaderNavLink>
                  )
                })}
                {HEADER_PAGES.map(page => (
                  <HeaderNavLink
                    isActive={activeHeaderPage === page.slug}
                    key={page.slug}
                    to={pathForDoc(page.area, page.slug)}
                  >
                    {page.label}
                  </HeaderNavLink>
                ))}
              </nav>

              <div className="min-w-0 flex-1" />

              <div className="flex shrink-0 items-center gap-[var(--a63-space-1)]">
                <DocsSearch />
                <Button
                  className="size-11 lg:size-9"
                  nativeButton={false}
                  render={
                    <a
                      aria-label="Atom63 on GitHub"
                      href={site.repository}
                      rel="noopener"
                      target="_blank"
                    />
                  }
                  size="icon-sm"
                  tone="muted"
                  variant="ghost"
                >
                  <GitHubMark />
                </Button>
                <Button
                  aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="size-11 lg:size-9"
                  onClick={toggle}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  {theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
                </Button>
                <DocsSidebarToggle />
              </div>
            </Container>
          </header>

          <div className="docs-body flex min-h-0 min-w-0 flex-1 overflow-hidden">
            <ScrollArea
              className="docs-body-scroll min-h-0 min-w-0 flex-1"
              showScrollbarOnHover
              viewportClassName="docs-body-scroll-viewport overflow-x-hidden overscroll-contain"
              viewportProps={{
                'data-mdx-scroll-root': '',
                'data-scroll-restoration-id': 'docs-body',
              }}
            >
              <Container
                // A class list, not a template string: the formatter trims a leading space inside one.
                className={[
                  'docs-workspace relative min-h-full gap-0',
                  hideSidebar && 'docs-workspace-full',
                ]
                  .filter(Boolean)
                  .join(' ')}
                maxWidth="wider"
                padding="none"
              >
                {hideSidebar
                  ? null
                  : (sidebar ?? (
                      <NavSidebar activeArea={activeArea} activeSection={activeSection} />
                    ))}
                <SidebarInset
                  className="docs-reading-canvas min-h-full min-w-0 overflow-visible"
                  id="design-system-main"
                  tabIndex={-1}
                >
                  {children}
                </SidebarInset>
              </Container>
            </ScrollArea>
          </div>
        </Container>
        <DesignSystemAppearanceMenu />
      </SidebarProvider>
    </div>
  )
}

function HeaderNavLink({
  children,
  isActive,
  to,
}: {
  children: ReactNode
  isActive: boolean
  to: string
}) {
  return (
    <Link
      aria-current={isActive ? 'page' : undefined}
      className="docs-header-nav-link relative flex h-11 items-center rounded-sm px-2.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-reduce:transition-none lg:h-9 lg:px-2"
      data-active={isActive || undefined}
      to={to}
    >
      {children}
    </Link>
  )
}

function DocsSidebarToggle() {
  const { openMobile, toggleSidebar } = useSidebar()

  return (
    <Button
      aria-expanded={openMobile}
      aria-label="Toggle navigation"
      className="size-11 shrink-0 md:hidden"
      onClick={toggleSidebar}
      size="icon-sm"
      type="button"
      variant="ghost"
    >
      <AnimatedHamburgerIcon open={openMobile} />
    </Button>
  )
}

function AnimatedHamburgerIcon({ open }: { open: boolean }) {
  const lineClassName =
    'absolute left-0 h-px w-4 rounded-full bg-current transition-transform duration-150 ease-out motion-reduce:transition-none'

  return (
    <span aria-hidden className="relative block size-4">
      <span
        className={`${lineClassName} ${open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-[3px]'}`}
      />
      <span
        className={`${lineClassName} top-1/2 -translate-y-1/2 ${
          open ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
        }`}
      />
      <span
        className={`${lineClassName} ${
          open ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-[3px]'
        }`}
      />
    </span>
  )
}

/** GitHub's mark; lucide-react ships no brand icons. */
function GitHubMark() {
  return (
    <svg aria-hidden fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  )
}
