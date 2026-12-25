'use client'

// packages/mdx/src/mdx-source-editor.tsx
import { useEffect, useState } from 'react'
import ImportedEditor from 'react-simple-code-editor'
import { highlightWithLoadedHighlighter, loadHighlighter } from './lib/use-shiki-highlight'

// The editor is CommonJS. A bundler that follows Node's rules for a default import from an ES
// module (Rolldown, so Vite 8) hands over the whole `exports` object, with the component one level
// down; others hand over the component.
const Editor: typeof ImportedEditor =
  'default' in ImportedEditor ? (ImportedEditor.default as typeof ImportedEditor) : ImportedEditor

export interface MdxSourceEditorProps {
  value: string
  onChange: (next: string) => void
  className?: string
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// react-simple-code-editor's highlight prop is synchronous; shiki loads async.
// Return escaped plain text until the shared highlighter is ready (forced
// re-render below), then highlighted spans. The spans carry both themes'
// colours (--shiki-light / --shiki-dark); mdx-editor.native.css picks one by
// the colour scheme, as CodeBlock does.
function highlight(code: string): string {
  const html = highlightWithLoadedHighlighter(code)
  if (!html) return escapeHtml(code)
  return html
    .replace(/^<pre[^>]*>/, '')
    .replace(/<\/pre>$/, '')
    .replace(/^<code[^>]*>/, '')
    .replace(/<\/code>$/, '')
}

/**
 * Editable MDX surface — a textarea layered over shiki-highlighted output.
 * Sibling of the read-only MdxSourceView; the panel chooses which to show.
 */
export function MdxSourceEditor({ value, onChange, className }: MdxSourceEditorProps) {
  const [, force] = useState(0)
  useEffect(() => {
    let active = true
    // loadHighlighter() dynamically imports shiki and CAN reject; without the
    // rejection handler a failed load became an unhandled rejection. On failure
    // we simply stay on the escaped plain-text fallback in highlight().
    loadHighlighter('tsx').then(
      () => {
        if (active) force(n => n + 1)
      },
      () => {
        // no-op: highlight() already degrades to escaped plain text
      }
    )
    return () => {
      active = false
    }
  }, [])

  return (
    <div
      className={['mdx-editor h-full overflow-auto', className ?? ''].filter(Boolean).join(' ')}
      data-slot="mdx-editor"
    >
      <Editor
        className="mdx-editor-input"
        highlight={highlight}
        onValueChange={onChange}
        padding="var(--mdx-editor-pad)"
        style={{ minHeight: '100%' }}
        textareaClassName="focus:outline-none"
        value={value}
      />
    </div>
  )
}
