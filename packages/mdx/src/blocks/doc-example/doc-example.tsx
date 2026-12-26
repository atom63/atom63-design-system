'use client'

import { CopyButton, Tabs, TabsList, TabsContent, TabsTrigger } from '@atom63/ui-react'
import { clsx } from 'clsx'
import { type ReactNode, useState } from 'react'
import { ExampleContainer } from '../../example-container'
import { TechnicalFrame } from '../../foundations/frame/framed-block'
import { mdxStyles } from '../../mdx-styles'
import { createSlot, pickRest, pickSlot } from '../../primitives/slots'
import { DocExampleCode } from '../doc-example-code'

const DocExampleTitleSlot = createSlot('doc-example-title')
const DocExamplePreviewSlot = createSlot('doc-example-preview')
const DocExampleCodeSlot = createSlot('doc-example-code')

const DOC_EXAMPLE_SLOTS = [DocExampleTitleSlot, DocExamplePreviewSlot, DocExampleCodeSlot]

export type DocExampleProps = {
  align?: 'left' | 'center'
  children: ReactNode
  className?: string
  code: string
  /** Label for the code tab (default: "Code"). */
  codeLabel?: string
  /** aria-label for the copy control when idle (default: "Copy example code"). */
  copyCodeLabel?: string
  /** aria-label for the copy control right after copying (default: "Copied to clipboard"). */
  copiedLabel?: string
  /** Visually-hidden live-region text announced after copying (default: "Example code copied"). */
  copiedAnnouncement?: string
  lang?: string
  /** Label for the preview tab (default: "Preview"). */
  previewLabel?: string
  title?: string
  wide?: boolean
}

function slugifyTitle(title: string) {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
}

export function DocExample({
  title,
  code,
  codeLabel = 'Code',
  copyCodeLabel = 'Copy example code',
  copiedLabel = 'Copied to clipboard',
  copiedAnnouncement = 'Example code copied',
  lang,
  previewLabel = 'Preview',
  children,
  className,
  align = 'center',
  wide = false,
}: DocExampleProps) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview')

  const slotTitle = pickSlot(children, DocExampleTitleSlot)
  const slotPreview = pickSlot(children, DocExamplePreviewSlot)
  const slotCode = pickSlot(children, DocExampleCodeSlot)
  const restChildren = pickRest(children, DOC_EXAMPLE_SLOTS)

  // Slots win over props; otherwise fall back to prop/bare-children behavior.
  const resolvedTitle = slotTitle ?? title
  const titleString = typeof resolvedTitle === 'string' ? resolvedTitle : undefined
  const previewContent = slotPreview ?? restChildren
  const codeContent = slotCode ?? <DocExampleCode code={code} lang={lang} />

  const headingId = titleString ? slugifyTitle(titleString) : undefined
  return (
    <figure
      className={clsx(
        'doc-example not-prose',
        resolvedTitle ? 'scroll-mt-24' : null,
        resolvedTitle ? mdxStyles.spacing.media : mdxStyles.spacing.block,
        className
      )}
      data-mdx-width="wide"
      data-slot="mdx-doc-example"
      id={headingId}
    >
      {resolvedTitle ? (
        <figcaption className="mdx-doc-example-title" data-slot="title">
          {resolvedTitle}
        </figcaption>
      ) : null}

      <Tabs
        onValueChange={value => {
          setTab(value === 'code' ? 'code' : 'preview')
        }}
        value={tab}
      >
        <TechnicalFrame
          className="doc-example-shell"
          headerEnd={
            <div
              className={clsx(
                'flex shrink-0 items-center justify-center',
                tab !== 'code' && 'pointer-events-none opacity-0'
              )}
            >
              <CopyButton
                aria-hidden={tab !== 'code'}
                copiedLabel={copiedLabel}
                label={copyCodeLabel}
                size="icon-sm"
                successMessage={copiedAnnouncement}
                tabIndex={tab === 'code' ? 0 : -1}
                value={code.trim()}
                variant="ghost"
              />
            </div>
          }
          headerStart={
            <TabsList
              aria-label={titleString ? `${titleString} example view` : 'Component example view'}
              size="sm"
            >
              <TabsTrigger value="preview">{previewLabel}</TabsTrigger>
              <TabsTrigger value="code">{codeLabel}</TabsTrigger>
            </TabsList>
          }
          panelClassName="overflow-hidden p-0"
        >
          <TabsContent className="doc-example-preview mdx-doc-example-preview" value="preview">
            <ExampleContainer align={align} embedded wide={wide}>
              {previewContent}
            </ExampleContainer>
          </TabsContent>
          <TabsContent className="doc-example-code" value="code">
            {codeContent}
          </TabsContent>
        </TechnicalFrame>
      </Tabs>
    </figure>
  )
}

DocExample.Title = DocExampleTitleSlot
DocExample.Preview = DocExamplePreviewSlot
DocExample.Code = DocExampleCodeSlot
