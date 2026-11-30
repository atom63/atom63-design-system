import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { prerender } from 'react-dom/static'
import { createDocsRouter } from './router'

/**
 * Renders one route to HTML at build time, with its lazy page loaded, so the
 * built file carries the page itself and not an empty root. The client
 * hydrates it; see `main.tsx` and `scripts/prerender.mjs`.
 */
export async function render(url: string): Promise<string> {
  const router = createDocsRouter(createMemoryHistory({ initialEntries: [url] }))
  await router.load()
  // React reports a part it could not render on the server here and leaves it
  // for the client; fail the build instead, so no page ships half empty.
  const errors: unknown[] = []
  const { prelude } = await prerender(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
    {
      onError: error => void errors.push(error),
      // Keep every finished part inline. React otherwise moves a large one out of
      // place for an inline script to swap in, which a reader without scripts never sees.
      progressiveChunkSize: Number.POSITIVE_INFINITY,
    }
  )
  const html = await new Response(prelude).text()
  if (errors.length > 0) throw errors[0]
  if (html.includes('<template id="B:'))
    throw new Error(`${url}: a part was left for a script to fill`)
  return html
}
