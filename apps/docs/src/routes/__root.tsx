import { Toaster } from '@atom63/ui-react'
import { useAppUpdate } from '@atom63/ui-react/inform/react'
import { createRootRoute, Outlet, useLocation } from '@tanstack/react-router'
import { useMemo } from 'react'
import pageMeta from 'virtual:atom63-page-meta'
import { SiteAppearanceProvider } from '../components/appearance/site-appearance'
import { DocProviders } from '../components/doc-providers'
import { Layout } from '../components/layout'
import { usePageMeta } from '../hooks/use-page-meta'
import { resolveDocTarget } from '../lib/doc-routing'
import { SIDEBARLESS_AREAS } from '../lib/doc-taxonomy'
import { site } from '../lib/site-meta'
import { ThemeProvider } from '../theme'

export const Route = createRootRoute({
  component: RootRoute,
})

function RootRoute() {
  const location = useLocation()
  const [, area, slug] = location.pathname.split('/')
  const activeTarget = resolveDocTarget(area, slug)

  // A full-screen component sets its own theme and mode, and must not save them as the reader's.
  if (location.pathname.startsWith('/preview/screen/')) {
    return (
      <DocProviders>
        <Outlet />
      </DocProviders>
    )
  }

  // A template preview fills its frame on its own, with no docs chrome around it.
  if (location.pathname.startsWith('/preview/')) {
    return (
      <ThemeProvider>
        <DocProviders>
          <Outlet />
        </DocProviders>
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider>
      <DocDevHooks />
      <DocProviders>
        <SiteAppearanceProvider>
          {location.pathname === '/' ? (
            // The homepage is a window of its own, with its menus for navigation.
            <Outlet />
          ) : (
            <Layout
              activeArea={activeTarget.area}
              activeSection={activeTarget.slug}
              hideSidebar={SIDEBARLESS_AREAS.has(activeTarget.area)}
            >
              <Outlet />
            </Layout>
          )}
        </SiteAppearanceProvider>
      </DocProviders>
      <Toaster closeButton={false} position="bottom-right" />
    </ThemeProvider>
  )
}

function DocDevHooks() {
  const { pathname } = useLocation()
  const overrides = useMemo(() => {
    const meta = pageMeta[pathname]
    const url = `${site.url}${pathname === '/' ? '' : pathname}`
    return meta
      ? { description: meta.description, ogTitle: meta.title, ogUrl: url, title: meta.title }
      : { ogUrl: url }
  }, [pathname])
  usePageMeta(overrides)
  // A docs tab stays open for days: offer a refresh once a newer deploy is live.
  useAppUpdate({ buildId: import.meta.env.A63_BUILD_ID, enabled: import.meta.env.PROD })

  return null
}
