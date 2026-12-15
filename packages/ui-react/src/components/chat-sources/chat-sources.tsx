'use client'

import { FileText, Globe } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../../lib/cn'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleIndicator,
  type CollapsibleProps,
  CollapsibleTrigger,
} from '../collapsible'

export type ChatSourcesProps = Omit<CollapsibleProps, 'children' | 'className'> & {
  /** The sources: ChatSource elements. */
  children?: React.ReactNode
  className?: string
  /** An icon before the label. */
  icon?: React.ReactNode
  /** The trigger text, which counts the sources: "Used 4 sources". */
  label: React.ReactNode
}

/*
 * The pages and documents an assistant reply drew on, folded under one trigger
 * that counts them, under the reply. It reads like ChatSteps, its neighbour in
 * a reply: a quiet text trigger and a list that hangs under it, so the two
 * stack as one quiet band. Built on Collapsible: the trigger is a button with
 * aria-expanded and the list is a list.
 */
export function ChatSources({
  children,
  className,
  icon,
  label,
  ...props
}: ChatSourcesProps): React.ReactElement {
  return (
    <Collapsible className={cn('a63-ChatSources', className)} data-slot="chat-sources" {...props}>
      <CollapsibleTrigger className="a63-ChatSources-trigger" data-slot="chat-sources-trigger">
        {icon ? (
          <span aria-hidden="true" className="a63-ChatSources-icon">
            {icon}
          </span>
        ) : null}
        <span className="a63-ChatSources-label">{label}</span>
        <CollapsibleIndicator />
      </CollapsibleTrigger>
      <CollapsibleContent className="a63-ChatSources-content" data-slot="chat-sources-content">
        <ul className="a63-ChatSources-list">{children}</ul>
      </CollapsibleContent>
    </Collapsible>
  )
}

export type ChatSourceProps = Omit<React.ComponentProps<'a'>, 'title'> & {
  /** A line under the title. Defaults to the link's host name, such as "system.atom63.io". */
  description?: React.ReactNode
  /** The page or document, by URL. A source with no `href` (a document) renders as text. */
  href?: string
  /** Replaces the icon: a site's favicon, say. Defaults to a globe for a link, a page for a document. */
  icon?: React.ReactNode
  /** The source's title. */
  title: React.ReactNode
}

function hostOf(href: string | undefined): string | undefined {
  if (!href) {
    return undefined
  }
  try {
    return new URL(href).host.replace(/^www\./, '')
  } catch {
    return undefined
  }
}

/*
 * One source: its icon, its title and a line under it, by default the host it
 * came from, so the reader can judge it before opening it. With an `href` the
 * whole row is one link; pass `target` and `rel` as for any link.
 */
export function ChatSource({
  className,
  description,
  href,
  icon,
  title,
  ...props
}: ChatSourceProps): React.ReactElement {
  const line = description ?? hostOf(href)
  const body = (
    <>
      <span aria-hidden="true" className="a63-ChatSource-icon" data-slot="chat-source-icon">
        {icon ?? (href ? <Globe /> : <FileText />)}
      </span>
      <span className="a63-ChatSource-body">
        <span className="a63-ChatSource-title">{title}</span>
        {line ? (
          <span className="a63-ChatSource-description" data-slot="chat-source-description">
            {line}
          </span>
        ) : null}
      </span>
    </>
  )

  return (
    <li className={cn('a63-ChatSource', className)} data-slot="chat-source">
      {href ? (
        <a className="a63-ChatSource-link" href={href} {...props}>
          {body}
        </a>
      ) : (
        <span className="a63-ChatSource-link">{body}</span>
      )}
    </li>
  )
}
