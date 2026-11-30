import { createRouter, type RouterHistory } from '@tanstack/react-router'

import { routeTree } from './routeTree.gen'

/** The docs router. The build prerenders with a memory history; the browser uses its own. */
export function createDocsRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    history,
    defaultPreload: 'intent',
    getScrollRestorationKey: location => location.pathname,
    scrollRestoration: true,
    scrollToTopSelectors: ['[data-scroll-restoration-id="docs-body"]'],
  })
}

export const router = createDocsRouter()

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
