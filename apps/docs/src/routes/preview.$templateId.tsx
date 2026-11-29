import { createFileRoute } from '@tanstack/react-router'
import { TemplatePreviewFrame } from '../components/blocks/template-preview-frame'

/* A template on its own, with no docs chrome, for the gallery's preview frames. */
export const Route = createFileRoute('/preview/$templateId')({
  component: PreviewRoute,
})

function PreviewRoute() {
  const { templateId } = Route.useParams()
  return <TemplatePreviewFrame templateId={templateId} />
}
