'use client'

import { CopyButton, ScrollArea } from '@atom63/ui-react'
import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { useContext } from 'react'
import { TechnicalFrame } from '../../foundations/frame/framed-block'
import { normalizeCodeLanguage, useShikiHighlightResult } from '../../lib/use-shiki-highlight'
import { mdxStyles } from '../../mdx-styles'
import { type CodeBlockVariant, CodeBlockVariantContext } from '../code-block-variant-context'

export type CodeBlockProps = {
  /** Code highlighted at build time, shown as is. Without it, the block highlights `code` itself. */
  children?: ReactNode
  className?: string
  code: string
  copyLabel?: string
  /** Label shown in place of an unknown language in the article header. */
  fallbackLangLabel?: string
  lang?: string
  /** Visually-hidden status text announced while syntax highlighting runs. */
  loadingLabel?: string
  maxHeight?: string
  /**
   * Show a numbered gutter. Defaults to a smart heuristic: on for `article`
   * blocks longer than 6 lines, off for short snippets and embedded blocks.
   */
  showLineNumbers?: boolean
  showCopyButton?: boolean
  spacing?: 'component' | 'none'
  /**
   * The file the code belongs to, such as `AGENTS.md`. The article header shows it in place
   * of the language. In MDX, write it on the fence: ```md title="AGENTS.md".
   */
  title?: string
  variant?: CodeBlockVariant
}

/** Line count above which the smart default turns line numbers on. */
const LINE_NUMBER_THRESHOLD = 6

function CodeFallback({ code, lang }: { code: string; lang?: string }) {
  return (
    <pre className="code-block-pre">
      <code className={clsx(lang && `language-${lang}`)}>{code.trim()}</code>
    </pre>
  )
}

function CodeBlockSurface({
  children,
  className,
  code,
  copyLabel = 'Copy code',
  fallbackLangLabel = 'code',
  lang,
  maxHeight = 'max-h-[min(32rem,70vh)]',
  showLineNumbers = false,
  showCopyButton = true,
  spacing,
  title,
  variant = 'article',
}: CodeBlockProps) {
  const displayLanguage = lang?.replace(/^language-/, '').trim()
  const resolvedSpacing = spacing ?? (variant === 'embedded' ? 'none' : 'component')

  if (variant === 'embedded') {
    return (
      <div
        className={clsx(
          'code-block code-block-embedded not-mdx mdx-block relative min-w-0',
          resolvedSpacing === 'component' && mdxStyles.spacing.component,
          className
        )}
        data-numbered={showLineNumbers || undefined}
        data-slot="mdx-code-block"
        data-variant="embedded"
      >
        <ScrollArea
          className="code-block-body h-auto min-w-0"
          showScrollbarOnHover
          viewportClassName={clsx('code-block-viewport', maxHeight)}
        >
          {children}
        </ScrollArea>
        {showCopyButton ? (
          <CopyButton
            className="code-block-copy absolute top-0 right-0 shrink-0"
            label={copyLabel}
            size="icon-sm"
            value={code.trim()}
            variant="ghost"
          />
        ) : null}
      </div>
    )
  }

  return (
    <TechnicalFrame
      className={clsx(
        'code-block mdx-code-block not-mdx mdx-block min-w-0',
        resolvedSpacing === 'component' && mdxStyles.spacing.component,
        className
      )}
      data-slot="mdx-code-block"
      data-variant="article"
      dataNumbered={showLineNumbers}
      headerEnd={
        showCopyButton ? (
          <CopyButton
            className="shrink-0"
            label={copyLabel}
            size="icon-sm"
            value={code.trim()}
            variant="ghost"
          />
        ) : null
      }
      headerStart={
        title ? (
          <span className="mdx-code-block-title truncate">{title}</span>
        ) : (
          <span className="mdx-code-block-lang truncate">
            {displayLanguage || fallbackLangLabel}
          </span>
        )
      }
      panelClassName="mdx-code-block-panel code-block-body min-w-0 overflow-hidden p-0"
      width="wide"
    >
      <ScrollArea className={maxHeight} scrollFade="vertical" showScrollbarOnHover>
        <div className="mdx-code-block-body">{children}</div>
      </ScrollArea>
    </TechnicalFrame>
  )
}

export function CodeBlock({
  children,
  code,
  lang = 'tsx',
  loadingLabel = 'Highlighting code',
  showLineNumbers,
  variant,
  ...props
}: CodeBlockProps) {
  const contextualVariant = useContext(CodeBlockVariantContext)
  const resolvedVariant = variant ?? contextualVariant ?? 'article'
  const normalizedLanguage = normalizeCodeLanguage(lang)
  // Children arrive already highlighted, so there is nothing to highlight and Shiki never loads.
  const { html, isLoading } = useShikiHighlightResult(children ? '' : code, lang)

  // Smart default: number substantial article blocks, leave short snippets clean.
  const resolvedLineNumbers =
    showLineNumbers ??
    (resolvedVariant === 'article' && code.trim().split('\n').length > LINE_NUMBER_THRESHOLD)

  if (children) {
    return (
      <CodeBlockSurface
        code={code}
        lang={normalizedLanguage ?? lang}
        showLineNumbers={resolvedLineNumbers}
        variant={resolvedVariant}
        {...props}
      >
        {children}
      </CodeBlockSurface>
    )
  }

  return (
    <CodeBlockSurface
      code={code}
      lang={normalizedLanguage ?? lang}
      showLineNumbers={resolvedLineNumbers}
      variant={resolvedVariant}
      {...props}
    >
      {html ? (
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <CodeFallback code={code} lang={normalizedLanguage} />
      )}
      {isLoading ? <span className="sr-only">{loadingLabel}</span> : null}
    </CodeBlockSurface>
  )
}
