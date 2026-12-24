import { MdxPageSkeleton, PageTableOfContents } from '@atom63/mdx/blocks'
import { Container, Page, ReaderLayout, Section } from '@atom63/ui-react/layout'
import { useLocation, useNavigate } from '@tanstack/react-router'
import { Suspense, useEffect } from 'react'
import { componentSlugFromDocSlug } from '../lib/component-catalog'
import { DEFAULT_DOC_SLUG, pathForDoc, resolveDocTarget } from '../lib/doc-routing'
import { DOC_AREA_DEFAULTS, getDocNavigation, isAuthoredPageSlug, PAGES } from '../lib/doc-pages'
import { useHashScroll } from '../lib/use-hash-scroll'
import { MDXContentProvider } from '../mdx/mdx-provider'
import {
  DOC_TOC_HEADING_SELECTOR,
  DocBreadcrumb,
  DocPageActions,
  DocPageFooterNav,
} from './doc-page-chrome'
import { ComponentContractSection } from './component-contract-section'
import { ComponentSpecSection } from './component-spec-section'
import { ComponentReferenceUtilities } from './component-reference-utilities'

type DocsPageProps = {
  area?: string
  slug?: string
}

/** Pages that need the reading column's full width, so they leave out the table of contents. */
const WIDE_PAGE_SLUGS = new Set(['pattern-templates', 'theme-builder', 'theme-review'])

export function DocsPage({ area, slug }: DocsPageProps) {
  const activeTarget = resolveDocTarget(area, slug)
  const MdxPage = PAGES[activeTarget.slug]
  const navigation = getDocNavigation(activeTarget.area, activeTarget.slug)
  const isAreaLanding =
    activeTarget.slug === DEFAULT_DOC_SLUG ||
    DOC_AREA_DEFAULTS[activeTarget.area] === activeTarget.slug
  const isAuthoredPage = isAuthoredPageSlug(activeTarget.slug)
  const authoredComponentSlug =
    activeTarget.area === 'components' && isAuthoredPage
      ? componentSlugFromDocSlug(activeTarget.slug)
      : null
  const pagePath = pathForDoc(activeTarget.area, activeTarget.slug)
  const location = useLocation()
  const navigate = useNavigate()
  const markdownPath = pagePath === '/' ? '/index.md' : `${pagePath}.md`

  useHashScroll(activeTarget.slug)

  // An old address (`/components/component-button`, `/start`) shows the page and moves to its current address.
  useEffect(() => {
    if (location.pathname !== pagePath) {
      void navigate({ hash: location.hash, replace: true, to: pagePath })
    }
  }, [location.hash, location.pathname, navigate, pagePath])

  return (
    <Page noPadding render={<div />}>
      <Container maxWidth="widest" padding="none">
        <Section
          className="docs-document-section"
          gap={false}
          removeTopSpacing={false}
          spacing="tight"
        >
          <ReaderLayout
            aside={
              WIDE_PAGE_SLUGS.has(activeTarget.slug) ? undefined : (
                <PageTableOfContents headingSelector={DOC_TOC_HEADING_SELECTOR} />
              )
            }
            asideClassName="docs-page-aside p-0"
            className={
              WIDE_PAGE_SLUGS.has(activeTarget.slug)
                ? 'docs-reader-layout docs-reader-layout-wide'
                : 'docs-reader-layout'
            }
            contentClassName="docs-reader-column !space-y-0"
          >
            <div className="docs-reader-surface">
              <DocPageActions markdownPath={markdownPath} slug={activeTarget.slug} />
              <div className="docs-page-flow space-y-8">
                <div className="docs-page-meta">
                  {isAreaLanding ? null : (
                    <DocBreadcrumb area={activeTarget.area} navigation={navigation} />
                  )}
                </div>
                <MDXContentProvider>
                  <Suspense fallback={<MdxPageSkeleton showRail={false} variant="docs" />}>
                    <MdxPage />
                    {/* An authored component page ends like a generated one: design spec, contract, import, related. */}
                    {authoredComponentSlug ? (
                      <>
                        <ComponentSpecSection componentSlug={authoredComponentSlug} />
                        <ComponentContractSection componentSlug={authoredComponentSlug} />
                        <ComponentReferenceUtilities componentSlug={authoredComponentSlug} />
                      </>
                    ) : null}
                  </Suspense>
                </MDXContentProvider>
                <DocPageFooterNav navigation={navigation} />
              </div>
            </div>
          </ReaderLayout>
        </Section>
      </Container>
    </Page>
  )
}
