import { mdxComponents } from '@atom63/mdx'
import { Component, Suspense, type ComponentType, type ErrorInfo, type ReactNode } from 'react'
import { componentLabel, type ComponentCatalogItem } from '../lib/component-catalog'
import { getComponentDoc } from '../lib/component-docs'
import { ComponentAccessibilitySection } from './component-accessibility-section'
import { componentDemo } from './component-demo'
import { ComponentContractSection } from './component-contract-section'
import { ComponentSpecSection } from './component-spec-section'
import {
  ComponentGuidanceList,
  ComponentGuidanceSection,
  ComponentUsage,
} from './component-guidance'
import { ComponentReferenceUtilities } from './component-reference-utilities'
import { TokenInspector } from './token-inspector'

function PreviewUnavailable({ reason }: { reason: string }) {
  return (
    <p className="m-0 text-sm text-muted-foreground" role="status">
      {reason}
    </p>
  )
}

type PreviewErrorBoundaryProps = {
  children: ReactNode
  resetKey: string
}

type PreviewErrorBoundaryState = {
  error: Error | null
}

class PreviewErrorBoundary extends Component<PreviewErrorBoundaryProps, PreviewErrorBoundaryState> {
  state: PreviewErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): PreviewErrorBoundaryState {
    return { error }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // The visible error state keeps a broken package example from taking down the docs route.
  }

  componentDidUpdate(previousProps: PreviewErrorBoundaryProps) {
    if (this.state.error && previousProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null })
    }
  }

  render() {
    if (this.state.error) {
      return (
        <PreviewUnavailable reason="This preview could not be rendered. The usage and API reference remain available below." />
      )
    }

    return this.props.children
  }
}

export function ComponentPreview({ slug }: { slug: string }) {
  const Demo = componentDemo(slug)
  if (!Demo) return <PreviewUnavailable reason="This component has no demo yet." />

  return (
    <PreviewErrorBoundary resetKey={slug}>
      <Suspense
        fallback={
          <div
            aria-label="Loading preview"
            className="flex min-h-44 w-full items-center justify-center rounded-xl border border-border/80 bg-card/40"
            role="status"
          >
            <span className="h-8 w-32 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
          </div>
        }
      >
        <Demo />
      </Suspense>
    </PreviewErrorBoundary>
  )
}

function StatusBadge({ status }: { status: ComponentCatalogItem['status'] }) {
  return (
    <span className="inline-flex min-h-7 items-center rounded-full border border-border bg-muted/50 px-2.5 text-xs font-medium text-muted-foreground capitalize">
      {status}
    </span>
  )
}

export function ComponentReferencePage({ componentSlug }: { componentSlug: string }) {
  const doc = getComponentDoc(componentSlug)
  const H1 = mdxComponents.h1
  const H2 = mdxComponents.h2
  const P = mdxComponents.p

  if (!doc) {
    return <PreviewUnavailable reason={`Unknown component: ${componentSlug}`} />
  }

  return (
    <>
      <div className="not-prose mb-6 flex flex-wrap items-center gap-3">
        <H1 className="m-0 flex-1">{doc.label}</H1>
        {doc.item.status === 'preview' ? <StatusBadge status={doc.item.status} /> : null}
      </div>
      <P>{doc.summary}</P>

      <H2 id="preview">Preview</H2>
      <TokenInspector slug={componentSlug}>
        <ComponentPreview slug={componentSlug} />
      </TokenInspector>

      <H2 id="when-to-use">When to use</H2>
      <ComponentUsage slug={componentSlug} />

      <H2 id="guidance">Guidance</H2>
      <ComponentGuidanceList slug={componentSlug} />

      <ComponentGuidanceSection slug={componentSlug} />

      <ComponentSpecSection componentSlug={componentSlug} />

      <ComponentAccessibilitySection componentSlug={componentSlug} />

      <ComponentContractSection componentSlug={componentSlug} />

      <ComponentReferenceUtilities componentSlug={componentSlug} />
    </>
  )
}

export function createComponentReferencePage(componentSlug: string): ComponentType {
  function GeneratedComponentReferencePage() {
    return <ComponentReferencePage componentSlug={componentSlug} />
  }

  GeneratedComponentReferencePage.displayName = `${componentLabel(componentSlug)}ReferencePage`
  return GeneratedComponentReferencePage
}
