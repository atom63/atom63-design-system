import { createFileRoute } from '@tanstack/react-router'
import { ThemeScreenPage } from '../components/theme/theme-screen-page'

/* A full-screen component on its own in one theme and mode, for the theme review page's frames. */
export const Route = createFileRoute('/preview/screen/$screenId')({
  component: ScreenRoute,
})

function ScreenRoute() {
  const { screenId } = Route.useParams()
  return <ThemeScreenPage screenId={screenId} />
}
