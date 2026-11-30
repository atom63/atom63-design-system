import { createFileRoute, useLocation } from '@tanstack/react-router'
import { DocsPage } from '../components/docs-page'

export const Route = createFileRoute('/$area')({
  component: AreaRoute,
})

function AreaRoute() {
  // Read both segments from the location: during a navigation the route params
  // can still hold the previous address while the location already has the next.
  const location = useLocation()
  const [, area, slug] = location.pathname.split('/')

  return <DocsPage area={area} slug={slug} />
}
