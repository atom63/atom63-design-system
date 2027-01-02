import { installStaleChunkReload } from '@atom63/ui-react/inform/updates'
import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { ignoreOptionalChunkErrors } from './lib/optional-chunk'
import { router } from './router'
import './styles/index.css'

// A tab opened before a deploy asks for page chunks the new deploy no longer has:
// reload once to pick up the new names, instead of showing the router's error page.
// The homepage's 3D parts fall back on a picture, so they never cause that reload.
ignoreOptionalChunkErrors()
installStaleChunkReload()

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element not found')
}

const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)

// The build prerenders each page into its own HTML file and marks the root with
// the route it rendered (scripts/prerender.mjs). Hydrate only that route: any
// other URL is served the landing page's file as a fallback, so start fresh there.
if (rootElement.dataset.prerendered === window.location.pathname) {
  // Tells the router the markup came from the server, so it renders the same
  // tree the prerender did (no client-only Suspense around the matches).
  router.ssr = { manifest: undefined }
  void router.load().then(() => hydrateRoot(rootElement, app))
} else {
  rootElement.replaceChildren()
  createRoot(rootElement).render(app)
}
